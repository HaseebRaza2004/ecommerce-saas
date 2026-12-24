"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function Accordion({
  items = [],
  allowMultiple = false,
  className = "",
}) {
  const [openIds, setOpenIds] = useState([]);

  const toggle = (id) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (allowMultiple) {
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return exists ? [] : [id];
    });
  };

  return (
    <div
      className={`divide-y divide-border-subtle border-y border-border-subtle ${className}`}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggle(item.id)}
              className="flex w-full items-center justify-between gap-4 py-4 text-start text-sm font-medium text-ink cursor-pointer"
            >
              <span>{item.title}</span>
              <ChevronDown
                className={`size-4 shrink-0 text-ink-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen ? (
              <div className="pb-4 text-start text-sm leading-relaxed text-ink-muted">
                {item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};