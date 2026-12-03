import type { ReactNode } from "react";
import { Button } from "../primitives/Button";

export type AsyncStatus = "loading" | "empty" | "error" | "populated";

export interface AsyncRegionProps {
  status: AsyncStatus;
  loadingSkeleton: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
  errorMessage?: string;
  onRetry?: () => void;
  children: ReactNode;
}

/**
 * Finite 4-State Async View Contract (`loading | empty | error | populated`).
 * Eliminates AI happy-path blindness by requiring every async surface to declare
 * geometry-matched skeletons, actionable zero-data onboarding, and retryable recovery.
 */
export function AsyncRegion({
  status,
  loadingSkeleton,
  emptyTitle,
  emptyDescription,
  emptyAction,
  errorMessage = "Unable to load records right now.",
  onRetry,
  children,
}: AsyncRegionProps) {
  if (status === "loading") {
    return (
      <div aria-busy="true" aria-live="polite">
        {loadingSkeleton}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div
        role="alert"
        style={{
          padding: "var(--density-pad-inline)",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--color-status-danger)",
          background: "var(--color-status-danger-bg)",
          color: "var(--color-status-danger-fg)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "var(--space-3)",
        }}
      >
        <span>{errorMessage}</span>
        {onRetry ? (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        ) : null}
      </div>
    );
  }

  if (status === "empty") {
    return (
      <section
        style={{
          padding: "var(--space-8) var(--density-pad-inline)",
          borderRadius: "var(--radius-md)",
          border: "1px dashed var(--color-border-subtle)",
          background: "var(--color-surface-sunken)",
          display: "grid",
          gap: "var(--space-2)",
          justifyItems: "start",
        }}
      >
        <h3 style={{ margin: 0, fontSize: "var(--text-lg)" }}>{emptyTitle}</h3>
        <p style={{ margin: 0, color: "var(--color-text-muted)", maxInlineSize: "54ch" }}>
          {emptyDescription}
        </p>
        {emptyAction ? <div style={{ marginBlockStart: "var(--space-2)" }}>{emptyAction}</div> : null}
      </section>
    );
  }

  return <>{children}</>;
}
