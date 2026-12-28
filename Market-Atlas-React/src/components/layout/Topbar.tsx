// Top bar: page name, search and date.
import { ChevronRight, Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import type { WorkspacePage } from "@/types";

export function Topbar({
  page,
  search,
  onSearch,
}: {
  page: WorkspacePage;
  search: string;
  onSearch: (value: string) => void;
}) {
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <header className="atlas-topbar">
      <div className="topbar-breadcrumb">
        <span>Workspace</span>
        <ChevronRight size={14} />
        <strong>
          {page === "builder"
            ? "Report builder"
            : page === "dashboard"
              ? "Overview"
              : page === "reports"
                ? "Reports"
                : page === "documents"
                  ? "My Documents"
                  : "Templates"}
        </strong>
      </div>
      <div className="topbar-actions">
        <label className="topbar-search">
          <Search size={16} />
          <Input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search reports..."
            aria-label="Search reports"
          />
        </label>
        <span className="topbar-divider" />
        <span className="topbar-date">{todayLabel}</span>
      </div>
    </header>
  );
}
