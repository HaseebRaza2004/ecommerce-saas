const TONES = {
  neutral: "bg-surface-muted text-ink border-border-subtle",
  primary: "bg-primary text-on-primary border-primary",
  accent: "bg-accent text-on-accent border-accent",
  softAccent: "bg-accent-soft text-accent border-transparent",
  outline: "bg-transparent text-ink border-border-strong",
};

export function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-ui border px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em] tabular-nums ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
};