// Click-to-edit text on the PDF pages.
import {
  createElement,
  useLayoutEffect,
  useRef,
  type ClipboardEvent,
  type ElementType,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { type Edit } from "@/lib/report-layout";

export type Mode = "page" | "measure";

export type OnEdit = (edit: Edit, value: string) => void;

/* ------------------------------------------------------------------ *
 * Editable — click-to-edit text that writes straight back to the report.
 * ------------------------------------------------------------------ */
type EditableProps = {
  value: string;
  onCommit: (next: string) => void;
  as?: ElementType | undefined;
  multiline?: boolean | undefined;
  placeholder?: string | undefined;
  className?: string | undefined;
  label?: string | undefined;
};

export function Editable({
  value,
  onCommit,
  as = "span",
  multiline = false,
  placeholder,
  className,
  label,
}: EditableProps) {
  const ref = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (element && element.textContent !== value && document.activeElement !== element)
      element.textContent = value;
  }, [value]);

  function handleBlur(event: FocusEvent<HTMLElement>) {
    const element = event.currentTarget;
    const raw = element.innerText.replace(/\u00a0/g, " ");
    const next = multiline ? raw.replace(/\n+$/, "") : raw.replace(/\s*\n+\s*/g, " ").trim();
    if (next !== value) onCommit(next);
    else if (element.textContent !== value) element.textContent = value;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.currentTarget.textContent = value;
      event.currentTarget.blur();
    } else if (event.key === "Enter" && !multiline) {
      event.preventDefault();
      event.currentTarget.blur();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLElement>) {
    event.preventDefault();
    const raw = event.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, multiline ? raw : raw.replace(/\s*\n+\s*/g, " "));
  }

  return createElement(as, {
    ref,
    className: `rd-text rd-editable ${className ?? ""}`.trim(),
    contentEditable: true,
    suppressContentEditableWarning: true,
    spellCheck: true,
    "aria-label": label,
    "data-placeholder": placeholder,
    onBlur: handleBlur,
    onKeyDown: handleKeyDown,
    onPaste: handlePaste,
  });
}

/** Editable on the page, plain text in the (hidden) measuring copy — both lay out identically. */
export function Txt({
  value,
  edit,
  mode,
  onEdit,
  as = "span",
  className,
  multiline,
  placeholder,
  label,
}: {
  value: string;
  edit?: Edit | undefined;
  mode: Mode;
  onEdit: OnEdit;
  as?: ElementType | undefined;
  className?: string | undefined;
  multiline?: boolean | undefined;
  placeholder?: string | undefined;
  label?: string | undefined;
}) {
  if (mode === "page" && edit) {
    return (
      <Editable
        as={as}
        className={className}
        value={value}
        multiline={multiline}
        placeholder={placeholder}
        label={label}
        onCommit={(next) => onEdit(edit, next)}
      />
    );
  }
  return createElement(as, { className: `rd-text ${className ?? ""}`.trim() }, value);
}
