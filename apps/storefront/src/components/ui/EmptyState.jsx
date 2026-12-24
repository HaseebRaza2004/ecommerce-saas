import { PackageOpen } from "lucide-react";

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  action = null,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-ui border border-border-subtle bg-surface-muted px-6 py-12 text-center ${className}`}
    >
      <Icon className="size-8 text-ink-muted" strokeWidth={1.5} />
      <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">
        {title}
      </h3>
      {description ? (
        <p className="mt-1.5 max-w-sm text-sm text-ink-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
};