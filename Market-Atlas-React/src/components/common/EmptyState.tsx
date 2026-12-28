// Message shown when a list is empty.
import { FileText } from "lucide-react";
import { type ReactNode } from "react";

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="empty-state-mark">
        <FileText size={20} />
      </span>
      <strong>{title}</strong>
      {action}
    </div>
  );
}
