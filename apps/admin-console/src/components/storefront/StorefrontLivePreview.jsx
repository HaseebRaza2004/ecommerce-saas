"use client";

import { MessageCircle, ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";

export function StorefrontLivePreview({ state, domain }) {
  const heroUrl = state.heroBanners?.[0];
  const radius = state.borderRadius || "8px";
  const isRtlStore =
    state.defaultLanguage === "ar" || state.defaultLanguage === "ur";

  return (
    <Card padded={false} className="sticky top-22 overflow-hidden">
      <div className="flex items-center justify-between border-b border-line bg-surface-subtle/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-danger/70" />
          <span className="size-2.5 rounded-full bg-warning/70" />
          <span className="size-2.5 rounded-full bg-success/70" />
          <span
            className="ms-2 max-w-44 truncate font-mono text-[11px] text-muted"
            dir="ltr"
          >
            {domain || "yourstore.pk"}
          </span>
        </div>
        <StatusPill tone="brand">Live preview</StatusPill>
      </div>

      <div
        dir={isRtlStore ? "rtl" : "ltr"}
        className="relative min-h-96 space-y-4 p-4 text-start transition-colors"
        style={{
          backgroundColor: state.secondaryColor,
          fontFamily: state.fontFamily,
        }}
      >
        {state.showAnnouncementBar && (
          <div
            className="-mx-4 -mt-4 px-3 py-1.5 text-center text-[11px] font-medium text-white"
            style={{ backgroundColor: state.accentColor }}
          >
            {state.announcementText ||
              "Free shipping on orders above PKR 5,000!"}
          </div>
        )}

        <div className="flex items-center justify-between border-b border-black/8 pb-3">
          <div className="flex items-center gap-2">
            {state.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={state.logoUrl}
                alt="Logo"
                className="size-7 rounded-md object-cover"
              />
            ) : (
              <span
                className="flex size-7 items-center justify-center text-xs font-bold text-white"
                style={{
                  backgroundColor: state.primaryColor,
                  borderRadius: radius,
                }}
              >
                {(state.storeName || "S").slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="text-xs font-bold text-slate-900">
              {state.storeName || "Your Store"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700">
            <span>{state.defaultCurrency}</span>
            <ShoppingBag className="size-3.5" />
          </span>
        </div>

        <div
          className="relative flex h-32 items-end overflow-hidden p-3.5 text-white"
          style={{ backgroundColor: state.primaryColor, borderRadius: radius }}
        >
          {heroUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={heroUrl}
              alt="Hero banner"
              className="absolute inset-0 size-full object-cover opacity-80"
            />
          )}
          <div className="relative z-10 space-y-1">
            <p className="text-xs font-bold drop-shadow-xs">
              New Season Collection
            </p>
            <span
              className="inline-block px-2.5 py-1 text-[10px] font-semibold text-white"
              style={{
                backgroundColor: state.accentColor,
                borderRadius: radius,
              }}
            >
              Shop Now
            </span>
          </div>
        </div>

        {state.categoryDisplayStyle === "visual_grid" ? (
          <div className="grid grid-cols-3 gap-2">
            {["Watches", "Audio", "Gadgets"].map((cat) => (
              <div
                key={cat}
                className="border border-black/8 bg-white p-2 text-center"
                style={{ borderRadius: radius }}
              >
                <div
                  className="mb-1.5 h-10 bg-slate-100"
                  style={{ borderRadius: radius }}
                />
                <p className="text-[10px] font-semibold text-slate-800">
                  {cat}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 border-y border-black/8 py-2">
            {["All", "Watches", "Audio", "Gadgets"].map((cat, i) => (
              <span
                key={cat}
                className="px-2.5 py-1 text-[10px] font-semibold"
                style={{
                  backgroundColor: i === 0 ? state.primaryColor : "#fff",
                  color: i === 0 ? "#fff" : "#334155",
                  borderRadius: radius,
                }}
              >
                {cat}
              </span>
            ))}
          </div>
        )}

        {state.enableWhatsappFloatingButton && (
          <div className="absolute inset-e-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md">
            <MessageCircle className="size-4" />
          </div>
        )}
      </div>
    </Card>
  );
};