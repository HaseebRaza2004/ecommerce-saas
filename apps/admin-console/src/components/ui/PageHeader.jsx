export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1 text-start">
        <h1 className="truncate text-2xl font-semibold tracking-tight text-ink sm:text-[26px]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs leading-relaxed text-muted">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
};