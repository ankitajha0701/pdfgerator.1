// Report builder: step menu, side panel and the current step.
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  FileChartColumnIncreasing,
  FileText,
  MapPin,
  Printer,
  Settings2,
  Trash2,
} from "lucide-react";

import { useState } from "react";
import { Field } from "@/components/common/Field";
import { IconButton } from "@/components/common/IconButton";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { downloadJson } from "@/lib/workspace-file";
import { yearsBetween, type ReportTemplate, type ResearchReport } from "@/lib/research-workspace";
import { slugify, printReport } from "@/lib/workspace-helpers";
import { builderSteps } from "@/pages/builder/builderSteps";
import { ChartsStep } from "@/pages/builder/steps/ChartsStep";
import { CompaniesStep } from "@/pages/builder/steps/CompaniesStep";
import { StyleStep } from "@/pages/builder/steps/FontsColorsStep";
import { MarketDataStep } from "@/pages/builder/steps/MarketDataStep";
import { ReportPreview } from "@/pages/builder/steps/PreviewStep";
import { GeographyStep } from "@/pages/builder/steps/RegionsStep";
import { ReportDetailsStep } from "@/pages/builder/steps/ReportDetailsStep";
import { ContentStep } from "@/pages/builder/steps/SectionsStep";
import { SegmentStep } from "@/pages/builder/steps/SegmentsStep";
import { TablesStep } from "@/pages/builder/steps/TablesStep";
import { type BuilderStep } from "@/types";

export function BuilderView({
  report,
  templates,
  selectedTemplateId,
  onTemplateChange,
  onUpdate,
  onSave,
  onBack,
  onDelete,
}: {
  report: ResearchReport;
  templates: ReportTemplate[];
  selectedTemplateId: string;
  onTemplateChange: (id: string) => void;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
  onSave: () => void;
  onBack: () => void;
  onDelete: () => void;
}) {
  const [step, setStep] = useState<BuilderStep>("details");

  const stepIndex = builderSteps.findIndex((item) => item.id === step);
  const activeStep = builderSteps[stepIndex];

  // Safely handle fields missing from older MongoDB documents.
  const segments = report.segments ?? [];
  const regions = report.regions ?? [];
  const sections = report.sections ?? [];
  const companies = report.companies ?? [];
  const marketData = report.marketData ?? {};

  function updateField<K extends keyof ResearchReport>(key: K, value: ResearchReport[K]) {
    onUpdate((current) => ({
      ...current,
      [key]: value,
      updatedAt: new Date().toISOString(),
    }));
  }

  const canAdvance = stepIndex < builderSteps.length - 1;
  const canGoBack = stepIndex > 0;

  function downloadPdf() {
    updateField("status", "Ready");

    window.setTimeout(() => {
      printReport(report.title || "Market Report");
    }, 150);
  }

  const selectedTemplate = templates.find((template) => template.id === selectedTemplateId);

  return (
    <div className="builder-page">
      <div className="builder-topline">
        <Button variant="ghost" size="sm" className="back-button" onClick={onBack}>
          <ArrowLeft size={16} />
          Reports
        </Button>

        <div className="builder-top-actions">
          <Button variant="outline" size="sm" onClick={() => setStep("preview")}>
            <FileChartColumnIncreasing size={15} />
            Preview
          </Button>

          <Button size="sm" className="primary-action" onClick={onSave}>
            <Check size={15} />
            Save draft
          </Button>

          <IconButton label="Delete report" onClick={onDelete}>
            <Trash2 size={16} />
          </IconButton>
        </div>
      </div>

      <div className="builder-heading">
        <div className="eyebrow">REPORT BUILDER</div>

        <div className="builder-title-line">
          <h1>{report.title || "Untitled market report"}</h1>
          <StatusBadge status={report.status} />
        </div>

        <p>{report.marketName || "Define your market, report scope and analysis."}</p>
      </div>

      <nav className="builder-step-nav" aria-label="Report sections">
        {builderSteps.map((item, index) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              className={`builder-step ${step === item.id ? "builder-step-active" : ""} ${
                index < stepIndex ? "builder-step-complete" : ""
              }`}
              onClick={() => setStep(item.id)}
            >
              <span className="builder-step-number">
                {index < stepIndex ? <Check size={13} /> : index + 1}
              </span>

              <Icon size={15} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="builder-layout">
        <main className="builder-main">
          <div className="builder-content-heading">
            <div>
              <div className="eyebrow">
                STEP {String(Math.max(0, stepIndex) + 1).padStart(2, "0")} /{" "}
                {String(builderSteps.length).padStart(2, "0")}
              </div>

              <h2>{activeStep?.label ?? "Report details"}</h2>
            </div>

            <span className="builder-content-icon">
              {activeStep ? <activeStep.icon size={18} /> : <FileText size={18} />}
            </span>
          </div>

          {step === "details" && <ReportDetailsStep report={report} updateField={updateField} />}

          {step === "segments" && <SegmentStep report={report} onUpdate={onUpdate} />}

          {step === "geography" && <GeographyStep report={report} onUpdate={onUpdate} />}

          {step === "market-data" && <MarketDataStep report={report} onUpdate={onUpdate} />}

          {step === "content" && <ContentStep report={report} onUpdate={onUpdate} />}

          {step === "companies" && <CompaniesStep report={report} onUpdate={onUpdate} />}

          {step === "tables" && <TablesStep report={report} onUpdate={onUpdate} />}

          {step === "charts" && <ChartsStep report={report} onUpdate={onUpdate} />}

          {step === "style" && <StyleStep report={report} onUpdate={onUpdate} />}

          {step === "preview" && (
            <ReportPreview
              report={report}
              template={selectedTemplate}
              onUpdate={onUpdate}
              onDownloadPdf={downloadPdf}
              onDownloadJson={() =>
                downloadJson(`${slugify(report.title || "market-report")}.json`, report)
              }
            />
          )}

          <div className="builder-footer-nav">
            <Button
              variant="outline"
              onClick={() => setStep(builderSteps[Math.max(0, stepIndex - 1)]?.id ?? "details")}
              disabled={!canGoBack}
            >
              <ChevronLeft size={16} />
              Previous
            </Button>

            <span className="builder-step-count">
              {Math.max(0, stepIndex + 1)} of {builderSteps.length}
            </span>

            {canAdvance ? (
              <Button
                onClick={() => setStep(builderSteps[stepIndex + 1]?.id ?? "preview")}
                className="primary-action"
              >
                Continue
                <ChevronRight size={16} />
              </Button>
            ) : (
              <Button onClick={downloadPdf} className="primary-action">
                <Printer size={16} />
                Download PDF
              </Button>
            )}
          </div>
        </main>

        <aside className="builder-aside">
          <section className="aside-section">
            <div className="aside-title">
              <span>REPORT SETUP</span>
              <Settings2 size={15} />
            </div>

            <Field label="PDF template">
              <select
                className="field-control select-control"
                value={selectedTemplateId || ""}
                onChange={(event) => onTemplateChange(event.target.value)}
              >
                {templates.length === 0 && <option value="">No templates</option>}

                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="aside-selected-template">
              <span className="template-mini-mark">
                <BookOpen size={15} />
              </span>

              <span>{selectedTemplate?.pages ?? "A4 portrait"}</span>

              <StatusBadge status={selectedTemplate?.status ?? "Active"} />
            </div>
          </section>

          <section className="aside-section">
            <div className="aside-title">
              <span>REPORT SCOPE</span>
              <MapPin size={15} />
            </div>

            <div className="scope-row">
              <span>Segments</span>
              <strong>{segments.length}</strong>
            </div>

            <div className="scope-row">
              <span>Regions</span>
              <strong>{regions.length}</strong>
            </div>

            <div className="scope-row">
              <span>Countries</span>
              <strong>
                {regions.reduce((count, region) => count + (region.countries?.length ?? 0), 0)}
              </strong>
            </div>

            <div className="scope-row">
              <span>Report years</span>
              <strong>
                {yearsBetween(report.historicalStartYear, report.forecastEndYear).length}
              </strong>
            </div>
          </section>

          <section className="aside-section aside-completion">
            <div className="aside-title">
              <span>COMPLETION</span>
              <span>{getCompletion(report)}%</span>
            </div>

            <div className="completion-track">
              <span
                className={`completion-fill completion-${
                  Math.round(getCompletion(report) / 10) * 10
                }`}
                style={{ width: `${getCompletion(report)}%` }}
              />
            </div>

            <p>
              {getCompletion(report) >= 70
                ? "Report details are taking shape."
                : "Add detail across the report sections."}
            </p>
          </section>

          <div className="aside-footer">
            <ShieldSeal />
            <span>Private workspace</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ShieldSeal() {
  return (
    <span className="shield-seal">
      <Check size={11} />
    </span>
  );
}

// Safely calculate report completion even when MongoDB fields are missing.
function getCompletion(report: ResearchReport): number {
  const title = report.title ?? "";
  const marketName = report.marketName ?? "";
  const description = report.description ?? "";

  const segments = report.segments ?? [];
  const regions = report.regions ?? [];
  const sections = report.sections ?? [];
  const companies = report.companies ?? [];

  // IMPORTANT: marketData may be undefined in older database records.
  const marketData = report.marketData ?? {};
  const globalMarketData = marketData["global"] ?? {};

  const checks = [
    Boolean(title.trim()),
    Boolean(marketName.trim()),
    Boolean(description.trim()),
    segments.length > 0,
    regions.length > 0,
    Object.keys(globalMarketData).length > 0,
    sections.length > 0,
    companies.length > 0,
  ];

  const completed = checks.filter(Boolean).length;

  return Math.round((completed / checks.length) * 100);
}
