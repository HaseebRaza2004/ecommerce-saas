"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export function Select({
  label,
  options = [],
  value,
  onChange,
  placeholder = "Select option",
  error = "",
  disabled = false,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const labelId = useId();
  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target))
        setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`relative flex w-full flex-col gap-1.5 text-start ${className}`}
    >
      {label ? (
        <span
          id={labelId}
          className="text-xs font-medium tracking-wide text-ink"
        >
          {label}
        </span>
      ) : null}
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? labelId : undefined}
        onClick={() => setOpen((v) => !v)}
        className={`sf-field flex h-11 w-full items-center justify-between gap-2 border-border-subtle bg-surface px-3.5 text-sm text-ink transition-colors focus-visible:border-primary focus-visible:outline-none disabled:opacity-50 cursor-pointer ${error ? "border-accent" : ""}`}
      >
        <span className={selected ? "truncate" : "truncate text-ink-muted"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-ink-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        role="listbox"
        inert={!open}
        className={`absolute top-full z-40 mt-1.5 max-h-60 w-full overflow-auto rounded-ui border border-border-strong bg-surface py-1 transition-[opacity,transform] duration-150 ${open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"}`}
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={active}
              onClick={() => {
                onChange?.(opt.value);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-start text-sm text-ink hover:bg-surface-muted cursor-pointer"
            >
              <span className="truncate">{opt.label}</span>
              {active ? (
                <Check className="size-4 shrink-0 text-primary" />
              ) : null}
            </button>
          );
        })}
      </div>

      {error ? <p className="text-xs text-accent">{error}</p> : null}
    </div>
  );
};