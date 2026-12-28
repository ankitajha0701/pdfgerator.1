// Workspace settings window: export and import.
import { Database, Download, Upload, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { IconButton } from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";

export function DataDialog({
  open,
  reportCount,
  templateCount,
  message,
  onClose,
  onExport,
  onImport,
}: {
  open: boolean;
  reportCount: number;
  templateCount: number;
  message: { tone: "ok" | "error"; text: string } | null;
  onClose: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="confirm-dialog data-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="data-dialog-head">
          <span className="data-dialog-icon">
            <Database size={20} />
          </span>
          <div>
            <h2 id="data-title">Workspace data</h2>
            <p>Kept only while this page is open. Export a JSON file before you close it.</p>
          </div>
          <IconButton label="Close" onClick={onClose}>
            <X size={16} />
          </IconButton>
        </div>
        <dl className="data-facts">
          <div>
            <dt>Contents</dt>
            <dd>
              {reportCount} {reportCount === 1 ? "report" : "reports"} · {templateCount}{" "}
              {templateCount === 1 ? "template" : "templates"}
            </dd>
          </div>
        </dl>
        {message ? (
          <p className={`data-message data-message-${message.tone}`} role="status">
            {message.text}
          </p>
        ) : null}
        <div className="data-actions">
          <Button variant="outline" onClick={onExport}>
            <Download size={15} /> Export JSON
          </Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <Upload size={15} /> Import JSON
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onImport(file);
              event.target.value = "";
            }}
          />
        </div>
      </div>
    </div>
  );
}
