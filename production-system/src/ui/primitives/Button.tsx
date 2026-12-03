import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  saved?: boolean;
  savedLabel?: string;
  children: ReactNode;
}

/**
 * Canonical `.ds-btn` Production Primitive (React 19 / RSC-compatible).
 * - Explicit `type="button"` default prevents accidental form submission.
 * - Uses CSS Grid 1/1 label stacking so `loading` / `saved` swaps cause 0px width shift (0 CLS).
 * - Blocks duplicate mutations via `aria-busy="true"` while keeping keyboard focus intact.
 */
export function Button({
  type = "button",
  variant = "primary",
  size = "md",
  loading = false,
  saved = false,
  savedLabel = "Saved",
  disabled,
  className = "",
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const isBusy = Boolean(loading);

  return (
    <button
      type={type}
      className={["ds-btn", className].filter(Boolean).join(" ")}
      data-variant={variant}
      data-size={size}
      disabled={disabled}
      aria-busy={isBusy || undefined}
      onClick={(event) => {
        if (isBusy || disabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      {...rest}
    >
      <span className="ds-btn__stack">
        <span data-hidden={isBusy || saved ? "true" : undefined}>{children}</span>
        {isBusy ? <span aria-live="polite">Processing...</span> : null}
        {!isBusy && saved ? <span aria-live="polite">{savedLabel}</span> : null}
      </span>
    </button>
  );
}
