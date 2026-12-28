// Draft / Ready / Active / Inactive label.
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: "Draft" | "Ready" | "Active" | "Inactive" }) {
  return (
    <Badge
      variant={status === "Ready" || status === "Active" ? "secondary" : "outline"}
      className={`status-badge status-${status.toLowerCase()}`}
    >
      <span className="status-dot" />
      {status}
    </Badge>
  );
}
