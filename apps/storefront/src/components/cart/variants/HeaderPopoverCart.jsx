"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useIsClient } from "@/hooks/useIsClient";
import { useLocale } from "@/context/LocaleContext";
import { CartContentStack } from "../shared/CartContentStack";

export function HeaderPopoverCart({ open, onClose, items, count, pricing }) {
  const isClient = useIsClient();
  const { t } = useLocale();
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) onClose?.();
    };
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!isClient) return null;

  return createPortal(
    <div
      ref={boxRef}
      inert={!open}
      role="dialog"
      aria-label={t("cart.title")}
      className={`fixed top-20 inset-e-4 z-50 flex max-h-[78dvh] w-[min(26rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-border-strong bg-surface-glass text-ink backdrop-blur-2xl transition-[opacity,transform] duration-200 sm:inset-e-6 ${
        open
          ? "translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-2 opacity-0"
      }`}
    >
      <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
        <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.14em] tabular-nums">
          {t("cart.title")} ({count})
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close")}
          className="rounded-full p-1 text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <CartContentStack items={items} pricing={pricing} onClose={onClose} />
      </div>
    </div>,
    document.body,
  );
};