const STATUS_TONES = {
  active: "bg-primary-soft text-primary border-border-subtle",
  delivered: "bg-primary-soft text-primary border-border-subtle",
  paid: "bg-primary-soft text-primary border-border-subtle",
  processing: "bg-surface-muted text-ink border-border-subtle",
  shipped: "bg-surface-muted text-ink border-border-strong",
  pending_payment: "bg-accent-soft text-accent border-transparent",
  cancelled: "bg-accent-soft text-accent border-transparent",
};

export function StatusPill({ status = "processing", label, className = "" }) {
  const key = String(status).toLowerCase();
  const display = label || key.replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${STATUS_TONES[key] || STATUS_TONES.processing} ${className}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {display}
    </span>
  );
};