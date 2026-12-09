"use client";

import { Button } from "@/components/ui/Button";

export function SegmentedTabs({
  tabs = [],
  activeId,
  onChange,
  className = "",
}) {
  return (
    <div className="max-w-full overflow-x-auto no-scrollbar pb-0.5">
      <div
        role="tablist"
        className={`inline-flex w-max flex-nowrap items-center gap-1 rounded-full border border-line bg-surface-subtle/80 p-1 ${className}`}
      >
        {tabs.map((tab) => {
          const active = tab.id === activeId;
          return (
            <Button
              key={tab.id}
              role="tab"
              aria-selected={active}
              variant="plain"
              size="auto"
              onClick={() => onChange(tab.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition-all ${
                active
                  ? "bg-surface font-semibold text-ink shadow-2xs"
                  : "font-medium text-muted hover:text-ink"
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`ms-1.5 rounded-full px-1.5 py-px text-[10px] tabular-nums ${
                    active
                      ? "bg-brand-soft text-brand"
                      : "bg-surface text-muted"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </Button>
          );
        })}
      </div>
    </div>
  );
};