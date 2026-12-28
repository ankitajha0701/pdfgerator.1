// Builder step 10: Preview.
import { Download, Printer, Sparkles } from "lucide-react";
import { useState } from "react";
import { MarketChart } from "@/components/charts/MarketChart";
import { ReportDocument } from "@/components/report/ReportDocument";
import { Button } from "@/components/ui/button";
import { type ReportTemplate, type ResearchReport } from "@/lib/research-workspace";
import { getSeriesOptions } from "@/lib/workspace-helpers";

export function ReportPreview({
  report,
  template,
  onUpdate,
  onDownloadPdf,
  onDownloadJson,
}: {
  report: ResearchReport;
  template: ReportTemplate | undefined;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
  onDownloadPdf: () => void;
  onDownloadJson: () => void;
}) {
  const [pageCount, setPageCount] = useState<number | null>(null);
  const options = getSeriesOptions(report);
  const series = options.some((option) => option.value === report.chart.series)
    ? report.chart.series
    : "global";

  return (
    <div className="editor-section preview-editor-section">
      <div className="preview-actions">
        <div className="preview-actions-copy">
          <h3>Report preview</h3>
          <p>
            {template?.name ?? "Market Atlas format"} · A4 portrait
            {pageCount ? ` · ${pageCount} pages` : ""}
          </p>
        </div>
        <div className="preview-actions-buttons">
          <Button variant="outline" onClick={onDownloadJson}>
            <Download size={16} /> Download JSON
          </Button>
          <Button onClick={onDownloadPdf} className="primary-action">
            <Printer size={16} /> Download PDF
          </Button>
        </div>
      </div>
      <p className="doc-hint">
        <Sparkles size={14} /> The PDF follows the Market Atlas report format: cover, table of
        contents, numbered chapters, tables and charts. Click any text on a page to edit it; changes
        update your report and save automatically. In the print dialog, choose “Save as PDF”.
      </p>
      <ReportDocument
        report={report}
        onUpdate={onUpdate}
        onLayout={setPageCount}
        chart={<MarketChart report={report} series={series} type={report.chart.type} />}
      />
    </div>
  );
}
