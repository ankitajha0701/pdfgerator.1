import { useCallback, useEffect, useState } from "react";

import {
  createEmptyWorkspace,
  type ReportTemplate,
  type ResearchReport,
  type WorkspaceState,
} from "@/lib/research-workspace";

import { reportAPI, templateAPI } from "@/lib/api";

function isMongoId(id: string) {
  return /^[a-f\d]{24}$/i.test(id);
}

function mapDocument(item: unknown) {
  const document = item as Record<string, unknown>;

  const rawDate = document["updatedAt"];
  const parsedDate = rawDate ? new Date(rawDate as string) : new Date();

  return {
    ...document,
    id: String(document["_id"] ?? document["id"] ?? ""),
    updatedAt: Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString(),
  };
}

export function useWorkspace() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(createEmptyWorkspace);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [reports, templates] = await Promise.all([reportAPI.getAll(), templateAPI.getAll()]);

      setWorkspace((previous) => ({
        reports: reports.map(mapDocument) as ResearchReport[],
        templates: templates.map(mapDocument) as ReportTemplate[],
        selectedTemplateId: previous.selectedTemplateId,
      }));
    } catch (err) {
      console.error("Workspace loading error:", err);
      setError(err instanceof Error ? err.message : "Failed to load workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const saveReport = async (report: ResearchReport) => {
    try {
      setSaving(true);
      setError(null);

      // Strip id for the payload; backend generates/owns _id.
      const { id, ...data } = report;

      const saved =
        id && isMongoId(id) ? await reportAPI.update(id, data) : await reportAPI.create(data);

      const mapped = mapDocument(saved) as ResearchReport;

      setWorkspace((previous) => ({
        ...previous,
        reports: [
          mapped,
          ...previous.reports.filter((item) => item.id !== mapped.id && item.id !== id),
        ],
      }));

      return mapped;
    } catch (err) {
      console.error("Save report error:", err);
      setError(err instanceof Error ? err.message : "Failed to save report.");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const deleteReport = async (id: string) => {
    try {
      setError(null);

      if (isMongoId(id)) {
        await reportAPI.delete(id);
      }

      setWorkspace((previous) => ({
        ...previous,
        reports: previous.reports.filter((item) => item.id !== id),
      }));
    } catch (err) {
      console.error("Delete report error:", err);
      setError(err instanceof Error ? err.message : "Failed to delete report.");
      throw err;
    }
  };

  const saveTemplate = async (template: ReportTemplate) => {
    try {
      setSaving(true);
      setError(null);

      const { id, ...data } = template;

      const saved =
        id && isMongoId(id) ? await templateAPI.update(id, data) : await templateAPI.create(data);

      const mapped = mapDocument(saved) as ReportTemplate;

      setWorkspace((previous) => ({
        ...previous,
        templates: [
          mapped,
          ...previous.templates.filter((item) => item.id !== mapped.id && item.id !== id),
        ],
        selectedTemplateId:
          previous.selectedTemplateId === id ? mapped.id : previous.selectedTemplateId,
      }));

      return mapped;
    } catch (err) {
      console.error("Save template error:", err);
      setError(err instanceof Error ? err.message : "Failed to save template.");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const deleteTemplate = async (id: string) => {
    try {
      if (isMongoId(id)) {
        await templateAPI.delete(id);
      }

      setWorkspace((previous) => ({
        ...previous,
        templates: previous.templates.filter((item) => item.id !== id),
        selectedTemplateId: previous.selectedTemplateId === id ? "" : previous.selectedTemplateId,
      }));
    } catch (err) {
      console.error("Delete template error:", err);
      setError(err instanceof Error ? err.message : "Failed to delete template.");
      throw err;
    }
  };

  return {
    workspace,
    setWorkspace,
    loading,
    saving,
    error,
    loadWorkspace,
    saveReport,
    deleteReport,
    saveTemplate,
    deleteTemplate,
  };
}
