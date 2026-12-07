const STYLES = {
  neutral: {
    wrap: "border-line bg-surface-subtle text-muted",
    dot: "bg-muted",
  },
  brand: { wrap: "border-brand/20 bg-brand-soft text-brand", dot: "bg-brand" },
  success: {
    wrap: "border-success/25 bg-success-soft text-success",
    dot: "bg-success",
  },
  warning: {
    wrap: "border-warning/25 bg-warning-soft text-warning",
    dot: "bg-warning",
  },
  danger: {
    wrap: "border-danger/25 bg-danger-soft text-danger",
    dot: "bg-danger",
  },
};

export function StatusPill({
  children,
  tone = "neutral",
  dot = true,
  className = "",
}) {
  const s = STYLES[tone] || STYLES.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${s.wrap} ${className}`}
    >
      {dot && (
        <span
          className={`size-1.5 shrink-0 rounded-full ${s.dot}`}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
};