import { useId, type InputHTMLAttributes } from "react";

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
}

/**
 * Accessible Form Field Primitive (`WCAG 2.2 AA`: 1.3.1, 1.4.1, 1.4.11, 3.3.1, 3.3.8).
 * - Automatically binds `<label htmlFor>` + `aria-describedby` (hint + error) + `aria-invalid`.
 * - Never blocks paste or password-manager autofill.
 * - Pairs error color with a crisp inline SVG warning icon (never emojis or color alone).
 */
export function Field({ id, label, hint, error, className = "", ...inputProps }: FieldProps) {
  const autoId = useId();
  const controlId = id ?? `field-${autoId}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={["ui-field", className].filter(Boolean).join(" ")}>
      <label htmlFor={controlId} className="ui-field__label">
        {label}
      </label>
      <input
        id={controlId}
        className="ui-field__control"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        {...inputProps}
      />
      {hint ? (
        <p id={hintId} className="ui-field__hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="ui-field__error" role="alert">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 4.5v4M8 11.25h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
