// Overview screen.
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock3,
  FileChartColumnIncreasing,
  FilePlus2,
  FileText,
  TrendingUp,
} from "lucide-react";
import { MarketChart } from "@/components/charts/MarketChart";
import { EmptyState } from "@/components/common/EmptyState";
import { MetricTile } from "@/components/common/MetricTile";
import { PageTitle } from "@/components/common/PageTitle";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ResearchReport, type WorkspaceState } from "@/lib/research-workspace";
import { shortDate } from "@/lib/workspace-helpers";

export function DashboardView({
  workspace,
  report,
  onCreate,
  onOpen,
  onViewReports,
}: {
  workspace: WorkspaceState;
  report: ResearchReport | undefined;
  onCreate: () => void;
  onOpen: (id: string) => void;
  onViewReports: () => void;
}) {
  const draftCount = workspace.reports.filter((item) => item.status === "Draft").length;
  const generatedCount = workspace.reports.filter((item) => item.status === "Ready").length;
  const activeTemplateCount = workspace.templates.filter((item) => item.status === "Active").length;
  const recent = [...workspace.reports].slice(0, 4);
  const displayReport = report ?? workspace.reports[0];

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="RESEARCH OPERATIONS"
        title="Market overview"
        description="Your report portfolio at a glance."
        action={
          <Button onClick={onCreate} className="primary-action">
            <FilePlus2 size={17} /> New report
          </Button>
        }
      />

      <section className="metric-grid" aria-label="Workspace metrics">
        <MetricTile
          label="Total reports"
          value={workspace.reports.length}
          note="Across all markets"
          icon={FileText}
          tone="cyan"
        />
        <MetricTile
          label="Active templates"
          value={activeTemplateCount}
          note={`${workspace.templates.length} total templates`}
          icon={BookOpen}
          tone="green"
        />
        <MetricTile
          label="Draft reports"
          value={draftCount}
          note="In progress"
          icon={Clock3}
          tone="amber"
        />
        <MetricTile
          label="Generated PDFs"
          value={generatedCount}
          note="Ready to export"
          icon={FileChartColumnIncreasing}
          tone="rose"
        />
      </section>

      <section className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">PORTFOLIO SIGNAL</div>
              <h2>{displayReport?.chart.title ?? "Market outlook"}</h2>
              <p>{displayReport?.marketName || "Select a report to view its market outlook"}</p>
            </div>
            {displayReport ? (
              <Badge variant="outline" className="period-badge">
                {displayReport.historicalStartYear} — {displayReport.forecastEndYear}
              </Badge>
            ) : null}
          </div>
          {displayReport ? (
            <MarketChart report={displayReport} compact />
          ) : (
            <EmptyState
              title="No reports yet"
              action={<Button onClick={onCreate}>Create a report</Button>}
            />
          )}
          <div className="chart-footnote">
            <span className="chart-legend-dot" /> Revenue outlook
            <span className="chart-footnote-spacer" />
            <span>
              {displayReport?.currency ?? "USD"} {displayReport?.unit.toLowerCase() ?? "billion"}
            </span>
          </div>
        </div>

        <aside className="panel snapshot-panel">
          <div className="panel-heading panel-heading-tight">
            <div>
              <div className="eyebrow">CURRENT BRIEF</div>
              <h2>Market snapshot</h2>
            </div>
            <span className="snapshot-icon">
              <TrendingUp size={18} />
            </span>
          </div>
          {displayReport ? (
            <>
              <div className="snapshot-market">
                <span>{displayReport.title}</span>
              </div>
              <div className="snapshot-value-row">
                <div>
                  <span className="snapshot-label">Base year · {displayReport.baseYear}</span>
                  <strong>
                    {displayReport.currency} {displayReport.marketSize || "—"} {displayReport.unit}
                  </strong>
                </div>
                <span className="snapshot-divider" />
                <div>
                  <span className="snapshot-label">Forecast · {displayReport.forecastEndYear}</span>
                  <strong>
                    {displayReport.currency} {displayReport.forecastMarketSize || "—"}{" "}
                    {displayReport.unit}
                  </strong>
                </div>
              </div>
              <div className="snapshot-cagr">
                <span className="cagr-mark">
                  <TrendingUp size={14} />
                </span>
                <span>
                  <strong>{displayReport.cagr || "—"}%</strong> forecast CAGR
                </span>
              </div>
              <Button
                variant="outline"
                className="full-width-button"
                onClick={() => onOpen(displayReport.id)}
              >
                Open report <ArrowRight size={15} />
              </Button>
            </>
          ) : (
            <EmptyState
              title="Add your first report"
              action={<Button onClick={onCreate}>Create report</Button>}
            />
          )}
        </aside>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading recent-heading">
          <div>
            <div className="eyebrow">WORKSPACE</div>
            <h2>Recent reports</h2>
          </div>
          <Button variant="ghost" onClick={onViewReports} className="text-action">
            All reports <ArrowRight size={15} />
          </Button>
        </div>
        {recent.length > 0 ? (
          <div className="report-table-wrap">
            <table className="report-list-table">
              <thead>
                <tr>
                  <th>Report</th>
                  <th>Period</th>
                  <th>Updated</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {recent.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="report-name-cell">
                        <span className="report-file-icon">
                          <FileText size={16} />
                        </span>
                        <span>
                          <strong>{item.title}</strong>
                          <small>{item.marketName || "Market not set"}</small>
                        </span>
                      </div>
                    </td>
                    <td>
                      {item.historicalStartYear}–{item.forecastEndYear}
                    </td>
                    <td>{shortDate(item.updatedAt)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="row-open-button"
                        onClick={() => onOpen(item.id)}
                      >
                        Open <ChevronRight size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No reports yet"
            action={<Button onClick={onCreate}>Create your first report</Button>}
          />
        )}
      </section>
    </div>
  );
}
