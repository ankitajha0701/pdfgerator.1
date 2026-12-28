// Shared types used across screens.
import { type ResearchReport } from "@/lib/research-workspace";

export type WorkspacePage = "dashboard" | "reports" | "documents" | "templates" | "builder";

export type BuilderStep =
  | "details"
  | "segments"
  | "geography"
  | "market-data"
  | "content"
  | "companies"
  | "tables"
  | "charts"
  | "style"
  | "preview";

export type DeleteTarget = { kind: "report" | "template"; id: string } | null;

export type UpdateReport = (update: (report: ResearchReport) => ResearchReport) => void;
