"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useIsClient } from "@/hooks/useIsClient";
import { useLocale } from "@/context/LocaleContext";
import { CartContentStack } from "../shared/CartContentStack";
import { FloatingCartPill } from "../shared/FloatingCartPill";

export function DynamicIslandCart({
  open,
  onOpen,
  onClose,
  items,
  count,
  pricing,
}) {
  const isClient = useIsClient();
  const { t } = useLocale();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {!open ? (
        <FloatingCartPill
          count={count}
          total={pricing.finalTotal}
          label={t("cart.expandDock")}
          onOpen={onOpen}
        />
      ) : null}

      {isClient
        ? createPortal(
            <div
              inert={!open}
              role="dialog"
              aria-modal="true"
              aria-label={t("cart.title")}
              className={`fixed inset-0 z-50 flex items-end justify-center p-4 transition-opacity duration-200 ${
                open ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <div
                onClick={onClose}
                className="absolute inset-0 bg-ink/35 backdrop-blur-xs"
              />
              <div className="sf-island-expand relative z-10 flex max-h-[82dvh] w-full max-w-lg flex-col overflow-hidden rounded-4xl border border-border-strong bg-surface-glass text-ink backdrop-blur-2xl">
                <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
                  <h2 className="font-heading text-base font-semibold tabular-nums">
                    {t("cart.title")} · {count}
                  </h2>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t("common.close")}
                    className="rounded-full p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-5">
                  <CartContentStack
                    items={items}
                    pricing={pricing}
                    onClose={onClose}
                  />
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
};