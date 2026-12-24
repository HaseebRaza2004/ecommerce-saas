"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useIsClient } from "@/hooks/useIsClient";

export function Modal({
  open = false,
  onClose,
  title = "",
  maxWidth = "max-w-lg",
  children,
}) {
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
      aria-label={title || "Dialog"}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-xs"
      />
      <div
        className={`relative z-10 w-full ${maxWidth} max-h-[90dvh] overflow-y-auto rounded-ui border border-border-strong bg-surface text-ink transition-transform duration-200 ${open ? "scale-100" : "scale-95"}`}
      >
        {title ? (
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="text-base font-semibold tracking-tight">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : null}
        <div className="p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
};