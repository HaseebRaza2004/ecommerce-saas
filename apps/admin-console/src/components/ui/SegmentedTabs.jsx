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
        className={`inline-flex w-max flex-nowrap items-center gap-1 rounded-full border border-line bg-surface-subtle/90 p-1 shadow-2xs ${className}`}
      >
        {tabs.map((tab) => {
          const active = tab.id === activeId;
          return (
            <Button
              key={tab.id}
              role="tab"
              aria-selected={active}
              variant={active ? "tabActive" : "tabIdle"}
              size="auto"
              onClick={() => onChange(tab.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs duration-200 ${
                active ? "font-semibold" : "font-medium"
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`ms-1.5 rounded-full px-1.5 py-px text-[10px] font-semibold tabular-nums transition-colors ${
                    active
                      ? "bg-brand-ink/18 text-brand-ink"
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