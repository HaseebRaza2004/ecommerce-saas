"use client";

export function ColorSwatchInput({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2 text-start">
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink">{label}</p>
        <p className="font-mono text-[11px] uppercase text-muted" dir="ltr">
          {value}
        </p>
      </div>
      <label
        className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-line shadow-2xs"
        style={{ backgroundColor: value }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
};