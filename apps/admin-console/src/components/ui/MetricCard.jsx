import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";

export function MetricCard({
  label,
  value,
  meta,
  pill,
  pillTone = "brand",
  icon: Icon,
}) {
  return (
    <Card className="flex flex-col justify-between gap-3.5 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        {Icon && (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-brand">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="space-y-1.5 text-start">
        <p className="truncate text-2xl font-semibold tracking-tight tabular-nums text-ink">
          {value}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {pill && (
            <StatusPill tone={pillTone} dot={false}>
              {pill}
            </StatusPill>
          )}
          {meta && <span className="truncate text-xs text-muted">{meta}</span>}
        </div>
      </div>
    </Card>
  );
};