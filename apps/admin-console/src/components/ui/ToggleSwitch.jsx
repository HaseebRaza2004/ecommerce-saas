"use client";

import { useId } from "react";

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}) {
  const id = useId();

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface-subtle/40 px-3.5 py-3 text-start">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="block cursor-pointer text-xs font-semibold text-ink"
        >
          {label}
        </label>
        {description && (
          <p className="mt-0.5 text-[11px] text-muted">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50 ${
          checked ? "bg-brand" : "bg-line"
        }`}
      >
        <span
          className={`pointer-events-none inline-block size-4.5 rounded-full bg-white shadow-xs transition-transform ${
            checked
              ? "translate-x-5.5 rtl:-translate-x-5.5"
              : "translate-x-0.5 rtl:-translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
};