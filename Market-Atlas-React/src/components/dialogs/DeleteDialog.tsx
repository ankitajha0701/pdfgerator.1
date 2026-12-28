// "Are you sure?" window before deleting.
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type DeleteTarget } from "@/types";

export function DeleteDialog({
  target,
  onCancel,
  onConfirm,
}: {
  target: DeleteTarget;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!target) return null;
  return (
    <div className="modal-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="confirm-icon">
          <Trash2 size={20} />
        </span>
        <h2 id="delete-title">Delete {target.kind}?</h2>
        <p>This will remove it from your saved data.</p>
        <div className="confirm-actions">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}
