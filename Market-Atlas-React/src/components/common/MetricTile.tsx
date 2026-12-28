// One number card on the Overview screen.
import { type LucideIcon } from "lucide-react";

export function MetricTile({
  label,
  value,
  note,
  icon: Icon,
  tone = "cyan",
}: {
  label: string;
  value: string | number;
  note: string;
  icon: LucideIcon;
  tone?: "cyan" | "green" | "amber" | "rose";
}) {
  return (
    <div className="metric-tile">
      <div className={`metric-icon metric-icon-${tone}`}>
        <Icon size={18} strokeWidth={1.8} />
      </div>
      <div className="metric-copy">
        <span className="metric-label">{label}</span>
        <strong className="metric-value">{value}</strong>
        <span className="metric-note">{note}</span>
      </div>
    </div>
  );
}
