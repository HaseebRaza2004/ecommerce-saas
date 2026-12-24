"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useIsClient } from "@/hooks/useIsClient";

export function SlideOverDrawer({
  open = false,
  onClose,
  title = "",
  side = "end",
  widthClass = "w-full max-w-md",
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

  const isStart = side === "start";
  const hiddenSlide = isStart
    ? "-translate-x-full rtl:translate-x-full"
    : "translate-x-full rtl:-translate-x-full";

  return createPortal(
    <div
      inert={!open}
      role="dialog"
      aria-modal="true"
      aria-label={title || "Panel"}
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-xs"
      />
      <aside
        className={`absolute inset-y-0 ${isStart ? "inset-s-0 border-e" : "inset-e-0 border-s"} flex ${widthClass} flex-col border-border-strong bg-surface text-ink transition-transform duration-250 ease-out ${open ? "translate-x-0" : hiddenSlide}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>,
    document.body,
  );
};