// Builder step 8: Charts.
import { MarketChart } from "@/components/charts/MarketChart";
import { Field } from "@/components/common/Field";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { type ChartKind, type ReportChart, type ResearchReport } from "@/lib/research-workspace";

export function ChartsStep({
  report,
  onUpdate,
}: {
  report: ResearchReport;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
}) {
  const options = getSeriesOptions(report);
  const series = options.some((option) => option.value === report.chart.series)
    ? report.chart.series
    : "global";

  function updateChart<K extends keyof ReportChart>(key: K, value: ReportChart[K]) {
    onUpdate((current) => ({
      ...current,
      chart: { ...current.chart, [key]: value },
    }));
  }

  return (
    <div className="editor-section">
      <div className="section-intro">
        <h3>Chart configuration</h3>
        <p>Choose the market series, chart style and labels for the report figure.</p>
      </div>
      <div className="chart-builder-grid">
        <div className="chart-options form-grid form-grid-two">
          <Field label="Chart title" className="field-span-two">
            <Input
              className="field-control"
              value={report.chart.title}
              onChange={(event) => updateChart("title", event.target.value)}
            />
          </Field>
          <Field label="Chart type">
            <select
              className="field-control select-control"
              value={report.chart.type}
              onChange={(event) => updateChart("type", event.target.value as ChartKind)}
            >
              <option value="area">Area chart</option>
              <option value="line">Line chart</option>
              <option value="column">Column chart</option>
              <option value="stacked-bar">Stacked bar chart</option>
              <option value="pie">Pie chart</option>
              <option value="donut">Donut chart</option>
              <option value="comparison">Comparison chart</option>
              <option value="market-share">Market share</option>
              <option value="regional">Regional distribution</option>
              <option value="country">Country comparison</option>
            </select>
          </Field>
          <Field label="Data series">
            <select
              className="field-control select-control"
              value={series}
              onChange={(event) => updateChart("series", event.target.value)}
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="X-axis label">
            <Input
              className="field-control"
              value={report.chart.xAxis}
              onChange={(event) => updateChart("xAxis", event.target.value)}
            />
          </Field>
          <Field label="Y-axis label">
            <Input
              className="field-control"
              value={report.chart.yAxis}
              onChange={(event) => updateChart("yAxis", event.target.value)}
            />
          </Field>
          <Field label="Legend position">
            <select
              className="field-control select-control"
              value={report.chart.legendPosition}
              onChange={(event) =>
                updateChart("legendPosition", event.target.value as ReportChart["legendPosition"])
              }
            >
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
              <option value="right">Right</option>
            </select>
          </Field>
        </div>
        <div className="chart-preview-card">
          <div className="chart-preview-heading">
            <span className="eyebrow">FIGURE PREVIEW</span>
            <Badge variant="outline">{report.chart.type.replaceAll("-", " ")}</Badge>
          </div>
          <h4>{report.chart.title}</h4>
          <MarketChart report={report} series={series} type={report.chart.type} />
          <div className="chart-axis-labels">
            <span>{report.chart.xAxis}</span>
            <span>{report.chart.yAxis}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function getSeriesOptions(report: ResearchReport) {
  const currentSeries = report.chart.series;

  return [
    { value: "global", label: "Global market" },
    ...(currentSeries !== "global" ? [{ value: currentSeries, label: currentSeries }] : []),
  ];
}
