"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useIsClient } from "@/hooks/useIsClient";
import { Button } from "@/components/ui/Button";

export function SlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) {
  const isClient = useIsClient();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!isClient) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal={open}
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-50 flex justify-end p-1.5 transition-opacity duration-250 sm:p-2 ${
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 bg-black/45 backdrop-blur-[3px] transition-opacity duration-250 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        className={`relative z-10 flex h-full w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:w-[40vw] lg:min-w-[420px] ${
          open
            ? "translate-x-0 opacity-100"
            : "translate-x-full opacity-0 rtl:-translate-x-full"
        }`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 text-start">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-ink">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
            )}
          </div>
          <Button
            variant="plain"
            size="iconSm"
            onClick={onClose}
            aria-label="Close panel"
          >
            <X className="size-4" />
          </Button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <footer className="border-t border-line bg-surface-subtle/50 px-5 py-3.5">
            {footer}
          </footer>
        )}
      </aside>
    </div>,
    document.body,
  );
};