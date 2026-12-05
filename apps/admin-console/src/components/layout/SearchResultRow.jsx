"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function SearchResultRow({ item, active, onHover, onSelect }) {
  const rowRef = useRef(null);
  const Icon = item.icon;

  useEffect(() => {
    if (active && rowRef.current) {
      rowRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [active]);

  return (
    <div ref={rowRef}>
      <Button
        variant={active ? "menuItemActive" : "menuItem"}
        size="auto"
        align="between"
        onMouseEnter={onHover}
        onClick={() => onSelect(item.href)}
        className="w-full gap-3 rounded-xl px-3 py-2.5"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            className={`flex size-9.5 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
              active
                ? "bg-surface text-brand shadow-2xs"
                : "bg-surface-subtle text-muted"
            }`}
          >
            {item.code ? item.code : <Icon className="size-4" />}
          </span>
          <span className="min-w-0 text-start">
            <span className="block truncate text-sm font-semibold text-ink">
              {item.label}
            </span>
            <span className="block truncate text-xs font-normal text-muted">
              {item.meta}
            </span>
          </span>
        </span>
        <ArrowRight
          className={`size-4 shrink-0 transition-transform rtl:rotate-180 ${
            active
              ? "translate-x-0.5 text-brand rtl:-translate-x-0.5"
              : "text-muted"
          }`}
        />
      </Button>
    </div>
  );
};