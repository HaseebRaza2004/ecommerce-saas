"use client";

import { useEffect, useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { STOREFRONT_UI_CONTRACT } from "@/config/storefrontContract";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { StorefrontHeroShell } from "@/components/hero/StorefrontHeroShell";
import { StorefrontCarouselShell } from "@/components/carousel/StorefrontCarouselShell";
import { StorefrontCategoryShell } from "@/components/categories/StorefrontCategoryShell";
import { StorefrontFlashSaleShell } from "@/components/flash-sale/StorefrontFlashSaleShell";
import { StorefrontProductGridShell } from "@/components/products/StorefrontProductGridShell";
import { StorefrontPromoBannerShell } from "@/components/promo/StorefrontPromoBannerShell";
import { StoreTrustBar } from "@/components/promo/StoreTrustBar";
import { StorefrontFooterShell } from "@/components/footer/StorefrontFooterShell";
import { WhatsAppFloatingCta } from "@/components/footer/WhatsAppFloatingCta";
import { DesignStudioDock } from "@/components/foundation/DesignStudioDock";

const VIEWPORTS = [
  { id: "desktop", label: "Desktop", icon: Monitor, widthClass: "w-full" },
  { id: "tablet", label: "Tablet", icon: Tablet, widthClass: "max-w-[768px]" },
  {
    id: "mobile",
    label: "Mobile",
    icon: Smartphone,
    widthClass: "max-w-[390px]",
  },
];

export function PreviewBridgeClient({
  categories = [],
  products = [],
  isEmbedded = false,
}) {
  const { store } = useStore();
  const [viewport, setViewport] = useState("desktop");

  useEffect(() => {
    if (
      !isEmbedded ||
      typeof window === "undefined" ||
      window.parent === window
    ) {
      return undefined;
    }

    // Notify Admin Console parent frame that Storefront Preview Bridge is mounted
    window.parent.postMessage(
      {
        type: STOREFRONT_UI_CONTRACT.postMessageEvents.READY,
        domain: store.domainUrl,
        contractVersion: STOREFRONT_UI_CONTRACT.version,
      },
      "*",
    );
    return undefined;
  }, [isEmbedded, store.domainUrl]);

  const activeVp = VIEWPORTS.find((v) => v.id === viewport) || VIEWPORTS[0];

  const storeContent = (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <StorefrontHeaderShell categories={categories} activeTab="home" />
      <main className="flex-1">
        <StorefrontHeroShell categories={categories} />
        <StorefrontCarouselShell categories={categories} isPrimaryHero />
        <StorefrontCategoryShell categories={categories} />
        <StorefrontFlashSaleShell products={products} />
        <StorefrontProductGridShell products={products} />
        <StorefrontPromoBannerShell />
        <StoreTrustBar />
      </main>
      <StorefrontFooterShell categories={categories} />
      <WhatsAppFloatingCta />
      {!isEmbedded ? <DesignStudioDock /> : null}
    </div>
  );

  // Embedded inside Admin Console iframe: render 100% clean full-bleed canvas
  if (isEmbedded) {
    return storeContent;
  }

  // Standalone /preview sandbox: includes Desktop / Tablet / Mobile viewport tester
  return (
    <div className="min-h-dvh bg-surface-muted">
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink">
          <span className="size-2 rounded-full bg-accent" />
          <span>Live Preview Sandbox</span>
          <span className="font-normal text-ink-muted">
            · {store.domainUrl}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-surface-muted p-1">
          {VIEWPORTS.map((vp) => {
            const Icon = vp.icon;
            const active = vp.id === viewport;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => setViewport(vp.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-primary text-on-primary"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Icon className="size-3.5" />
                <span className="hidden sm:inline">{vp.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`mx-auto transition-[max-width] duration-300 ${activeVp.widthClass} ${
          viewport !== "desktop"
            ? "my-4 overflow-hidden rounded-3xl border border-border-strong"
            : ""
        }`}
      >
        {storeContent}
      </div>
    </div>
  );
};