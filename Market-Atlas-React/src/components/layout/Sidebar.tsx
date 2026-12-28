// Left menu.
import { BarChart3, ChevronDown, FilePlus2, MoreHorizontal, Settings2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { navItems } from "@/components/layout/navItems";
import { USER } from "@/config";
import type { WorkspacePage } from "@/types";

export function Sidebar({
  page,
  setPage,
  reportCount,
  onNew,
  onOpenData,
}: {
  page: WorkspacePage;
  setPage: (page: WorkspacePage) => void;
  reportCount: number;
  onNew: () => void;
  onOpenData: () => void;
}) {
  return (
    <aside className="atlas-sidebar">
      <div className="brand-lockup">
        <span className="brand-mark">
          <BarChart3 size={20} strokeWidth={2.2} />
        </span>
        <span className="brand-wordmark">
          Market<span>Atlas</span>
        </span>
      </div>
      <div className="workspace-switcher">
        <span className="workspace-avatar">MA</span>
        <span className="workspace-switcher-copy">
          <strong>Research workspace</strong>
          <small>Personal space</small>
        </span>
        <ChevronDown size={15} />
      </div>
      <div className="sidebar-caption">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              variant="ghost"
              className={`sidebar-link ${page === item.id ? "sidebar-link-active" : ""}`}
              onClick={() => setPage(item.id)}
              aria-current={page === item.id ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={1.9} />
              <span>{item.label}</span>
              {item.id === "reports" ? <span className="sidebar-count">{reportCount}</span> : null}
            </Button>
          );
        })}
        <Button
          variant="ghost"
          className={`sidebar-link ${page === "builder" ? "sidebar-link-active" : ""}`}
          onClick={onNew}
        >
          <FilePlus2 size={17} strokeWidth={1.9} />
          <span>Form builder</span>
        </Button>
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-caption">YOUR WORKSPACE</div>
        <Button variant="ghost" className="sidebar-link sidebar-settings" onClick={onOpenData}>
          <Settings2 size={17} />
          <span>Workspace settings</span>
        </Button>
        <div className="sidebar-profile">
          <span className="profile-avatar">{USER.initials}</span>
          <span className="profile-copy">
            <strong>{USER.name}</strong>
            <small>{USER.role}</small>
          </span>
          <MoreHorizontal size={17} />
        </div>
      </div>
    </aside>
  );
}
