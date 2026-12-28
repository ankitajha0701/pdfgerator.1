import { useEffect, useState } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { DataDialog } from "@/components/dialogs/DataDialog";
import { DeleteDialog } from "@/components/dialogs/DeleteDialog";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { Button } from "@/components/ui/button";

import { useWorkspace } from "@/hooks/useWorkspace";
import { createEntityId, type ReportTemplate, type ResearchReport } from "@/lib/research-workspace";
import { downloadJson, isWorkspaceState } from "@/lib/workspace-file";
import { createBlankReport } from "@/lib/workspace-helpers";

import { BuilderView } from "@/pages/builder/BuilderPage";
import { DashboardView } from "@/pages/DashboardPage";
import { MyDocumentsView } from "@/pages/MyDocumentsPage";
import { ReportsView } from "@/pages/ReportsPage";
import { TemplateManager } from "@/pages/TemplatesPage";

import type { DeleteTarget, WorkspacePage } from "@/types";

export default function App() {
  const {
    workspace,
    setWorkspace,
    loading,
    saving,
    error,
    saveReport: persistReport,
    deleteReport,
    saveTemplate: persistTemplate,
    deleteTemplate,
  } = useWorkspace();

  const [page, setPage] = useState<WorkspacePage>("dashboard");
  const [activeReportId, setActiveReportId] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [dataOpen, setDataOpen] = useState(false);
  const [dataMessage, setDataMessage] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (dataOpen) setDataMessage(null);
  }, [dataOpen]);

  const activeReport =
    workspace.reports.find((report) => report.id === activeReportId) ?? workspace.reports[0];

  async function importWorkspaceFile(file: File) {
    try {
      const parsed: unknown = JSON.parse(await file.text());

      if (!isWorkspaceState(parsed)) {
        throw new Error("Not a Market Atlas workspace file");
      }

      for (const report of parsed.reports) {
        await persistReport(report);
      }

      for (const template of parsed.templates) {
        await persistTemplate(template);
      }

      if (parsed.reports[0]) {
        setActiveReportId(parsed.reports[0].id);
      }

      setPage("reports");

      setDataMessage({
        tone: "ok",
        text: `Imported ${parsed.reports.length} reports and ${parsed.templates.length} templates into the database.`,
      });
    } catch (err) {
      setDataMessage({
        tone: "error",
        text:
          err instanceof Error
            ? `Import failed: ${err.message}`
            : "Import failed: the file is not valid JSON.",
      });
    }
  }

  function openReport(id: string) {
    setActiveReportId(id);
    setPage("builder");
  }

  async function createReport() {
    try {
      const report = createBlankReport();

      // Log the exact payload so you can compare it with the backend schema.
      console.log("POST /api/reports payload:", report);

      const savedReport = await persistReport(report);

      setActiveReportId(savedReport.id);
      setPage("builder");
    } catch (err) {
      console.error("Create report error:", err);
      setDataMessage({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not create report.",
      });
    }
  }

  function updateActiveReport(update: (report: ResearchReport) => ResearchReport) {
    if (!activeReport) return;

    setWorkspace((current) => ({
      ...current,
      reports: current.reports.map((report) =>
        report.id === activeReport.id ? update(report) : report,
      ),
    }));
  }

  async function handleSaveReport() {
    if (!activeReport) return;

    try {
      const updatedReport: ResearchReport = {
        ...activeReport,
        status: "Draft",
        updatedAt: new Date().toISOString(),
      };

      const savedReport = await persistReport(updatedReport);

      setActiveReportId(savedReport.id);

      setDataMessage({
        tone: "ok",
        text: "Report saved successfully in MongoDB.",
      });
    } catch (err) {
      console.error("Save report error:", err);

      setDataMessage({
        tone: "error",
        text: err instanceof Error ? err.message : "Failed to save report.",
      });
    }
  }

  async function updateTemplate(template: ReportTemplate) {
    try {
      await persistTemplate({
        ...template,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error("Update template error:", err);
    }
  }

  async function createTemplate() {
    const template: ReportTemplate = {
      id: createEntityId("template"),
      name: "New report template",
      description: "A custom market research report layout.",
      status: "Inactive",
      pages: "A4 portrait",
      updatedAt: new Date().toISOString(),
      html: '<article class="report"><small>MARKET ATLAS</small><h1>{{title}}</h1><p>{{subtitle}}</p><h2>{{market}}</h2><p>{{market_size}} {{currency}} {{unit}} · {{cagr}}% CAGR</p></article>',
      css: ".report { font-family: Arial, sans-serif; color: #17364b; padding: 40px; } h1 { font-size: 32px; } h2 { color: #157c94; }",
    };

    try {
      const savedTemplate = await persistTemplate(template);

      setWorkspace((current) => ({
        ...current,
        selectedTemplateId: savedTemplate.id,
      }));

      setPage("templates");
    } catch (err) {
      console.error("Create template error:", err);
      setDataMessage({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not create template.",
      });
    }
  }

  async function duplicateTemplate(template: ReportTemplate) {
    const duplicate: ReportTemplate = {
      ...template,
      id: createEntityId("template"),
      name: `${template.name} copy`,
      status: "Inactive",
      updatedAt: new Date().toISOString(),
    };

    try {
      await persistTemplate(duplicate);
    } catch (err) {
      console.error("Duplicate template error:", err);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      if (deleteTarget.kind === "report") {
        const remaining = workspace.reports.filter((report) => report.id !== deleteTarget.id);

        await deleteReport(deleteTarget.id);

        if (activeReportId === deleteTarget.id) {
          setActiveReportId(remaining[0]?.id ?? "");
          setPage("reports");
        }
      } else {
        await deleteTemplate(deleteTarget.id);
      }

      setDeleteTarget(null);
    } catch (err) {
      console.error("Delete error:", err);
      setDataMessage({
        tone: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    }
  }

  return (
    <div className="atlas-app">
      <Sidebar
        page={page}
        setPage={setPage}
        reportCount={workspace.reports.length}
        onNew={() => void createReport()}
        onOpenData={() => setDataOpen(true)}
      />

      <div className="atlas-main">
        <Topbar page={page} search={search} onSearch={setSearch} />

        <main className={`atlas-content ${page === "builder" ? "atlas-content-builder" : ""}`}>
          {loading ? (
            <div className="page-stack">
              <p>Loading reports from MongoDB...</p>
            </div>
          ) : null}

          {!loading && error ? (
            <div className="page-stack">
              <p role="alert">Database error: {error}</p>
              <Button onClick={() => window.location.reload()}>Retry</Button>
            </div>
          ) : null}

          {!loading && !error && page === "dashboard" ? (
            <DashboardView
              workspace={workspace}
              report={activeReport}
              onCreate={() => void createReport()}
              onOpen={openReport}
              onViewReports={() => setPage("reports")}
            />
          ) : null}

          {!loading && !error && page === "reports" ? (
            <ReportsView
              reports={workspace.reports}
              search={search}
              onSearch={setSearch}
              onCreate={() => void createReport()}
              onOpen={openReport}
              onDelete={(id) => setDeleteTarget({ kind: "report", id })}
            />
          ) : null}

          {!loading && !error && page === "documents" ? (
            <MyDocumentsView
              reports={workspace.reports}
              search={search}
              onCreate={() => void createReport()}
              onOpen={openReport}
              onDelete={(id) => setDeleteTarget({ kind: "report", id })}
            />
          ) : null}

          {!loading && !error && page === "templates" ? (
            <TemplateManager
              templates={workspace.templates}
              report={activeReport}
              selectedTemplateId={workspace.selectedTemplateId}
              onUpdate={updateTemplate}
              onDuplicate={duplicateTemplate}
              onCreate={() => void createTemplate()}
              onDelete={(id) => setDeleteTarget({ kind: "template", id })}
              onUse={(id) =>
                setWorkspace((current) => ({
                  ...current,
                  selectedTemplateId: id,
                }))
              }
            />
          ) : null}

          {!loading && !error && page === "builder" && activeReport ? (
            <BuilderView
              key={activeReport.id}
              report={activeReport}
              templates={workspace.templates}
              selectedTemplateId={workspace.selectedTemplateId}
              onTemplateChange={(id) =>
                setWorkspace((current) => ({
                  ...current,
                  selectedTemplateId: id,
                }))
              }
              onUpdate={updateActiveReport}
              onSave={handleSaveReport}
              onBack={() => setPage("reports")}
              onDelete={() =>
                setDeleteTarget({
                  kind: "report",
                  id: activeReport.id,
                })
              }
            />
          ) : null}

          {!loading && !error && page === "builder" && !activeReport ? (
            <EmptyState
              title="Create a report to get started"
              action={<Button onClick={() => void createReport()}>New report</Button>}
            />
          ) : null}

          {saving ? <p className="save-status">Saving to database...</p> : null}

          {dataMessage ? (
            <p role="status" className="save-status">
              {dataMessage.text}
            </p>
          ) : null}
        </main>
      </div>

      <MobileNav page={page} setPage={setPage} onNew={() => void createReport()} />

      <DeleteDialog
        target={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />

      <DataDialog
        open={dataOpen}
        reportCount={workspace.reports.length}
        templateCount={workspace.templates.length}
        message={dataMessage}
        onClose={() => setDataOpen(false)}
        onExport={() => downloadJson("market-atlas-workspace.json", workspace)}
        onImport={(file) => void importWorkspaceFile(file)}
      />
    </div>
  );
}
