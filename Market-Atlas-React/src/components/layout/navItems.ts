// Items in the main menu.
import { BookOpen, FileText, FolderOpen, LayoutDashboard, type LucideIcon } from "lucide-react";
import { type WorkspacePage } from "@/types";

export const navItems: { id: WorkspacePage; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "documents", label: "My Documents", icon: FolderOpen },
  { id: "templates", label: "Templates", icon: BookOpen },
];
