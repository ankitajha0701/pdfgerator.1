// My Documents screen: every report as a document you can open, download or delete.
import { Download, FileText, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { IconButton } from "@/components/common/IconButton";
import { PageTitle } from "@/components/common/PageTitle";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { type ResearchReport } from "@/lib/research-workspace";
import { downloadJson } from "@/lib/workspace-file";
import { shortDate, slugify } from "@/lib/workspace-helpers";

export function MyDocumentsView({
  reports,
  search,
  onCreate,
  onOpen,
  onDelete,
}: {
  reports: ResearchReport[];
  search: string;
  onCreate: () => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const query = search.trim().toLowerCase();
  const documents = reports.filter((report) =>
    `${report.title} ${report.marketName}`.toLowerCase().includes(query),
  );

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="LIBRARY"
        title="My Documents"
        description={`${reports.length} ${reports.length === 1 ? "document" : "documents"}`}
        action={
          <Button onClick={onCreate} className="primary-action">
            New document
          </Button>
        }
      />
      <section className="panel report-library-panel">
        {documents.length > 0 ? (
          <div className="report-table-wrap">
            <table className="report-list-table library-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Updated</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {documents.map((report) => (
                  <tr key={report.id}>
                    <td>
                      <div className="report-name-cell">
                        <span className="report-file-icon">
                          <FileText size={16} />
                        </span>
                        <span>
                          <strong>{report.title}</strong>
                          <small>{report.marketName || "Market research report"}</small>
                        </span>
                      </div>
                    </td>
                    <td>{shortDate(report.updatedAt)}</td>
                    <td>
                      <StatusBadge status={report.status} />
                    </td>
                    <td className="report-row-actions">
                      <Button variant="outline" size="sm" onClick={() => onOpen(report.id)}>
                        Open
                      </Button>
                      <IconButton
                        label={`Download ${report.title}`}
                        onClick={() => downloadJson(`${slugify(report.title)}.json`, report)}
                      >
                        <Download size={15} />
                      </IconButton>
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
            title={query ? "No documents match your search" : "No documents yet"}
            action={query ? undefined : <Button onClick={onCreate}>Create document</Button>}
          />
        )}
      </section>
    </div>
  );
}
