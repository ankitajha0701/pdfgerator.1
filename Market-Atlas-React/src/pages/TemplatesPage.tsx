// Templates screen and template editor.
import { Check, Clock3, Copy, FileText, Plus, Settings2, Trash2 } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Field } from "@/components/common/Field";
import { IconButton } from "@/components/common/IconButton";
import { PageTitle } from "@/components/common/PageTitle";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type ReportTemplate, type ResearchReport } from "@/lib/research-workspace";

export function TemplateManager({
  templates,
  report,
  selectedTemplateId,
  onUpdate,
  onDuplicate,
  onCreate,
  onDelete,
  onUse,
}: {
  templates: ReportTemplate[];
  report: ResearchReport | undefined;
  selectedTemplateId: string;
  onUpdate: (template: ReportTemplate) => void;
  onDuplicate: (template: ReportTemplate) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onUse: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="page-stack templates-page">
      <PageTitle
        eyebrow="REPORT DESIGN"
        title="Report templates"
        description="Choose a report layout for your next market analysis."
        action={
          <Button onClick={onCreate} className="primary-action">
            <Plus size={17} /> New template
          </Button>
        }
      />
      <div className="template-list">
        {templates.map((template, index) => (
          <article
            className={`template-card ${selectedTemplateId === template.id ? "template-card-selected" : ""}`}
            key={template.id}
          >
            <div
              className={`template-cover template-cover-${index % 3}`}
              role="img"
              aria-label={`${template.name} report preview`}
            >
              <div className="template-cover-page">
                <div className="template-cover-topline">
                  <span>MARKET ATLAS</span>
                  <span>RESEARCH SERIES</span>
                </div>
                <div className="template-cover-title">
                  {report?.title || "Global market outlook"}
                </div>
                <div className="template-cover-subtitle">
                  {template.name} · {report?.baseYear ?? new Date().getFullYear()}
                </div>
                <div className="template-cover-metrics">
                  <div>
                    <span>BASE MARKET</span>
                    <strong>
                      {report?.currency ?? "USD"} {report?.marketSize || "—"} {report?.unit}
                    </strong>
                  </div>
                  <div>
                    <span>FORECAST CAGR</span>
                    <strong>{report?.cagr || "—"}%</strong>
                  </div>
                  <div>
                    <span>OUTLOOK</span>
                    <strong>{report?.forecastEndYear ?? "—"}</strong>
                  </div>
                </div>
                <div className="template-cover-chart">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="template-cover-footer">
                  <span>MARKET INTELLIGENCE</span>
                  <span>01 / 06</span>
                </div>
              </div>
            </div>
            <div className="template-card-content">
              <div className="template-card-heading">
                <div className="template-title-line">
                  <h2>{template.name}</h2>
                  <StatusBadge status={template.status} />
                </div>
                <p className="template-summary">{template.description}</p>
                <div className="template-meta">
                  <span>
                    <FileText size={14} /> {template.pages}
                  </span>
                  <span>
                    <Clock3 size={14} /> Updated {template.updatedAt}
                  </span>
                </div>
              </div>
              <div className="template-actions">
                <Button
                  variant={selectedTemplateId === template.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => onUse(template.id)}
                >
                  {selectedTemplateId === template.id ? (
                    <>
                      <Check size={14} /> Selected
                    </>
                  ) : (
                    "Use template"
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingId(editingId === template.id ? null : template.id)}
                >
                  <Settings2 size={14} />{" "}
                  {editingId === template.id ? "Close editor" : "Edit source"}
                </Button>
                <IconButton
                  label={`Duplicate ${template.name}`}
                  onClick={() => onDuplicate(template)}
                >
                  <Copy size={15} />
                </IconButton>
                <IconButton label={`Delete ${template.name}`} onClick={() => onDelete(template.id)}>
                  <Trash2 size={15} />
                </IconButton>
              </div>
            </div>
            {editingId === template.id ? (
              <div className="template-editor template-editor-open">
                <div className="template-editor-fields">
                  <Field label="Template name">
                    <Input
                      value={template.name}
                      onChange={(event) => onUpdate({ ...template, name: event.target.value })}
                    />
                  </Field>
                  <Field label="Description">
                    <Input
                      value={template.description}
                      onChange={(event) =>
                        onUpdate({ ...template, description: event.target.value })
                      }
                    />
                  </Field>
                  <div className="template-code-grid">
                    <Field label="HTML template">
                      <Textarea
                        className="code-editor"
                        value={template.html}
                        onChange={(event) => onUpdate({ ...template, html: event.target.value })}
                        spellCheck={false}
                      />
                    </Field>
                    <Field label="CSS styles">
                      <Textarea
                        className="code-editor"
                        value={template.css}
                        onChange={(event) => onUpdate({ ...template, css: event.target.value })}
                        spellCheck={false}
                      />
                    </Field>
                  </div>
                </div>
                <div className="template-live-preview">
                  <div className="eyebrow">LIVE PREVIEW</div>
                  {report ? (
                    <iframe
                      title={`${template.name} preview`}
                      className="template-preview-frame"
                      sandbox=""
                      srcDoc={buildTemplatePreview(template, report)}
                    />
                  ) : (
                    <div className="preview-empty">Create a report to preview this template.</div>
                  )}
                </div>
              </div>
            ) : null}
          </article>
        ))}
        {templates.length === 0 ? (
          <EmptyState
            title="No templates yet"
            action={<Button onClick={onCreate}>Create template</Button>}
          />
        ) : null}
      </div>
    </div>
  );
}

function buildTemplatePreview(template: ReportTemplate, report: ResearchReport): string {
  const values: Record<string, string> = {
    title: report.title,
    subtitle: report.subtitle,
    market: report.marketName,
    base_year: String(report.baseYear),
    market_size: report.marketSize,
    forecast_market_size: report.forecastMarketSize,
    forecast_end_year: String(report.forecastEndYear),
    cagr: report.cagr,
    currency: report.currency,
    unit: report.unit,
  };
  const html = template.html.replace(/\{\{([a-z_]+)\}\}/g, (_match, key: string) =>
    escapeHtml(values[key] ?? ""),
  );
  return `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;padding:16px;background:#fff;} ${template.css}</style></head><body>${html}</body></html>`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const escaped: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return escaped[character] ?? character;
  });
}
