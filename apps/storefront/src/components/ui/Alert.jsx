import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const TONE_MAP = {
  info: { icon: Info, cls: "bg-surface-muted border-border-subtle text-ink" },
  accent: {
    icon: AlertCircle,
    cls: "bg-accent-soft border-accent/30 text-ink",
  },
  primary: {
    icon: CheckCircle2,
    cls: "bg-primary-soft border-primary/25 text-ink",
  },
};

export function Alert({ tone = "info", title, children, className = "" }) {
  const { icon: Icon, cls } = TONE_MAP[tone] || TONE_MAP.info;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-ui border px-4 py-3 text-start text-sm ${cls} ${className}`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 space-y-0.5">
        {title ? <p className="font-medium">{title}</p> : null}
        {children ? (
          <div className="text-xs text-ink-muted">{children}</div>
        ) : null}
      </div>
    </div>
  );
};