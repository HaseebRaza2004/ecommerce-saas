"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useIsClient } from "@/hooks/useIsClient";

export function BottomSheet({ open = false, onClose, title = "", children }) {
  const isClient = useIsClient();

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!isClient) return null;

  return createPortal(
    <div
      inert={!open}
      role="dialog"
      aria-modal="true"
      aria-label={title || "Sheet"}
      className={`fixed inset-0 z-50 flex items-end transition-opacity duration-200 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-xs"
      />
      <div
        className={`relative z-10 flex max-h-[75dvh] w-full flex-col rounded-t-2xl border-t border-border-strong bg-surface text-ink transition-transform duration-250 ease-out ${open ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="flex justify-center pt-2.5 pb-1">
          <span
            className="h-1 w-10 rounded-full bg-border-strong"
            aria-hidden="true"
          />
        </div>
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-3">
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
};