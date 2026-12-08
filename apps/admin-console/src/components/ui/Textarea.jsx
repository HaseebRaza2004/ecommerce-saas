"use client";

import { useId } from "react";
import { useLocale } from "@/context/LocaleContext";

export function Textarea({
  label,
  error,
  hint,
  rows = 4,
  forceLtr = false,
  className = "",
  ...props
}) {
  const id = useId();
  const { dir } = useLocale();

  return (
    <div className="flex flex-col gap-1.5 text-start">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-ink">
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        dir={forceLtr ? "ltr" : dir}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink transition-colors placeholder:text-muted/70 focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-brand/20 disabled:cursor-not-allowed disabled:opacity-60 ${
          error ? "border-danger" : "border-line"
        } ${className}`}
        {...props}
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
      {!error && hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
};