// Bottom menu on phones.
import { BookOpen, FileText, FolderOpen, LayoutDashboard, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type WorkspacePage } from "@/types";

export function MobileNav({
  page,
  setPage,
  onNew,
}: {
  page: WorkspacePage;
  setPage: (page: WorkspacePage) => void;
  onNew: () => void;
}) {
  return (
    <nav className="mobile-nav" aria-label="Primary navigation">
      <Button
        variant="ghost"
        className={page === "dashboard" ? "mobile-nav-active" : ""}
        onClick={() => setPage("dashboard")}
      >
        <LayoutDashboard size={18} />
        <span>Overview</span>
      </Button>
      <Button
        variant="ghost"
        className={page === "reports" ? "mobile-nav-active" : ""}
        onClick={() => setPage("reports")}
      >
        <FileText size={18} />
        <span>Reports</span>
      </Button>
      <Button
        variant="ghost"
        className={page === "documents" ? "mobile-nav-active" : ""}
        onClick={() => setPage("documents")}
      >
        <FolderOpen size={18} />
        <span>Documents</span>
      </Button>
      <Button
        variant="ghost"
        className={page === "builder" ? "mobile-nav-active" : ""}
        onClick={onNew}
      >
        <Plus size={18} />
        <span>New</span>
      </Button>
      <Button
        variant="ghost"
        className={page === "templates" ? "mobile-nav-active" : ""}
        onClick={() => setPage("templates")}
      >
        <BookOpen size={18} />
        <span>Templates</span>
      </Button>
    </nav>
  );
}
