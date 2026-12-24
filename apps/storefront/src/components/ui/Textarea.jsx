import { useId } from "react";

export function Textarea({
  label,
  error,
  hint,
  rows = 3,
  className = "",
  id: providedId,
  ...props
}) {
  const autoId = useId();
  const id = providedId || autoId;

  return (
    <div className="flex w-full flex-col gap-1.5 text-start">
      {label ? (
        <label
          htmlFor={id}
          className="text-xs font-medium tracking-wide text-ink"
        >
          {label}
        </label>
      ) : null}
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`sf-field w-full resize-y border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-primary focus:outline-none disabled:opacity-50 ${error ? "border-accent" : ""} ${className}`}
        {...props}
      />
      {error ? (
        <p role="alert" className="text-xs text-accent">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
};