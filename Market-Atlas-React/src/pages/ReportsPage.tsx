// Reports list screen.
import { FilePlus2, FileText, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { IconButton } from "@/components/common/IconButton";
import { PageTitle } from "@/components/common/PageTitle";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type ResearchReport } from "@/lib/research-workspace";
import { shortDate } from "@/lib/workspace-helpers";

export function ReportsView({
  reports,
  search,
  onSearch,
  onCreate,
  onOpen,
  onDelete,
}: {
  reports: ResearchReport[];
  search: string;
  onSearch: (value: string) => void;
  onCreate: () => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [filter, setFilter] = useState<"All reports" | "Draft" | "Ready">("All reports");
  const filteredReports = reports.filter((report) => {
    const matchesStatus = filter === "All reports" || report.status === filter;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query || `${report.title} ${report.marketName}`.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="LIBRARY"
        title="Reports"
        description={`${reports.length} reports in your workspace`}
        action={
          <Button onClick={onCreate} className="primary-action">
            <FilePlus2 size={17} /> New report
          </Button>
        }
      />
      <div className="report-toolbar">
        <div className="segmented-filter" role="tablist" aria-label="Filter reports">
          {(["All reports", "Draft", "Ready"] as const).map((tab) => (
            <Button
              type="button"
              key={tab}
              variant="ghost"
              role="tab"
              aria-selected={filter === tab}
              className={`filter-tab ${filter === tab ? "filter-tab-active" : ""}`}
              onClick={() => setFilter(tab)}
            >
              {tab}
              {tab === "All reports" ? <span className="tab-count">{reports.length}</span> : null}
            </Button>
          ))}
        </div>
        <label className="inline-search">
          <Search size={16} />
          <Input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search reports"
            aria-label="Search reports"
          />
        </label>
      </div>
      <section className="panel report-library-panel">
        {filteredReports.length > 0 ? (
          <div className="report-table-wrap">
            <table className="report-list-table library-table">
              <thead>
                <tr>
                  <th>Report title</th>
                  <th>Market</th>
                  <th>Period</th>
                  <th>Updated</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td>
                      <div className="report-name-cell">
                        <span className="report-file-icon">
                          <FileText size={16} />
                        </span>
                        <span>
                          <strong>{report.title}</strong>
                          <small>{report.subtitle || "Market research report"}</small>
                        </span>
                      </div>
                    </td>
                    <td>{report.marketName || "—"}</td>
                    <td>
                      {report.historicalStartYear}–{report.forecastEndYear}
                    </td>
                    <td>{shortDate(report.updatedAt)}</td>
                    <td>
                      <StatusBadge status={report.status} />
                    </td>
                    <td className="report-row-actions">
                      <Button variant="outline" size="sm" onClick={() => onOpen(report.id)}>
                        Edit report
                      </Button>
                      <IconButton
                        label={`Delete ${report.title}`}
                        onClick={() => onDelete(report.id)}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title={search ? "No reports match your search" : "No reports in this view"}
            action={search ? undefined : <Button onClick={onCreate}>Create report</Button>}
          />
        )}
      </section>
    </div>
  );
}
