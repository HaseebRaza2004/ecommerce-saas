import { useId } from "react";

export function Input({
  label,
  error,
  hint,
  forceLtr = false,
  startIcon = null,
  endSlot = null,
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
      <div className="relative flex items-center">
        {startIcon ? (
          <span className="pointer-events-none absolute inset-s-3 text-ink-muted">
            {startIcon}
          </span>
        ) : null}
        <input
          id={id}
          dir={forceLtr ? "ltr" : undefined}
          aria-invalid={Boolean(error)}
          className={`sf-field h-11 w-full border-border-subtle bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-primary focus:outline-none disabled:opacity-50 ${startIcon ? "ps-10" : ""} ${endSlot ? "pe-10" : ""} ${error ? "border-accent" : ""} ${className}`}
          {...props}
        />
        {endSlot ? <span className="absolute inset-e-2.5">{endSlot}</span> : null}
      </div>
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