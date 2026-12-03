"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./Button";

export interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Isolated Client Leaf Island (`"use client"`) for Top-Layer `<dialog>` Modals.
 * Keeps parent layouts Server-Component-safe while providing native focus trapping,
 * `Escape` dismissal, backdrop click dismissal, and `@starting-style` motion.
 */
export function Dialog({ open, title, description, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="ui-dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "1rem" }}>
        <div>
          <h2 id={titleId} style={{ margin: 0, fontSize: "var(--text-lg)" }}>
            {title}
          </h2>
          {description ? (
            <p id={descId} style={{ margin: "0.25rem 0 0", color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
              {description}
            </p>
          ) : null}
        </div>
        <Button variant="secondary" size="sm" onClick={onClose} aria-label="Close dialog">
          Close
        </Button>
      </header>
      <div style={{ marginBlockStart: "var(--space-4)" }}>{children}</div>
    </dialog>
  );
}
