// JSON export and import helpers. Nothing is stored in the browser.
import { type WorkspaceState } from "./research-workspace";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isWorkspaceState(value: unknown): value is WorkspaceState {
  if (!isRecord(value)) return false;
  const { reports, templates } = value;
  return (
    Array.isArray(reports) &&
    Array.isArray(templates) &&
    reports.every((item) => isRecord(item) && typeof item["id"] === "string") &&
    templates.every((item) => isRecord(item) && typeof item["id"] === "string")
  );
}

/** Downloads any JSON-serialisable value as a file in the browser. */
export function downloadJson(filename: string, value: unknown): void {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
