"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { Button, SlideOverDrawer } from "@/components/ui";
import { getContrastInk } from "@/lib/themeTokens";

const MATERIALS = ["solid", "glass", "transparent"];
const BUTTON_SHAPES = ["fully_rounded", "sharp", "ghost"];
const CATEGORIES = [
  { id: "kinetic_accordion_bento", label: "01 Expanding Bento" },
  { id: "editorial_portraits", label: "02 Lookbook Grid" },
  { id: "spotlight_story_strip", label: "03 Story Rail" },
  { id: "text_bar_interactive", label: "04 Text Bar" },
];
const DEMO_COUNTS = [
  { val: 2, label: "2 (<3 Guard)" },
  { val: 6, label: "6 (Full 2x3)" },
  { val: 8, label: "8 (+See All)" },
];
const HEROES = [
  { id: "architectural_editorial", label: "01 Architectural" },
  { id: "centered_trifold", label: "02 Trifold" },
  { id: "campaign_spotlight", label: "03 Campaign" },
  { id: "bento_atelier", label: "04 Bento" },
];
const CAROUSELS = [
  { id: "cinematic_editorial", label: "01 Cinematic" },
  { id: "split_lookbook", label: "02 Lookbook" },
  { id: "depth_showcase", label: "03 Depth Deck" },
];
const HEADERS = [
  { id: "floating_island", label: "Floating Island" },
  { id: "luxury_center", label: "Luxury Center" },
  { id: "megastore", label: "Megastore" },
  { id: "split_editorial", label: "Split Editorial" },
];
const PALETTES = [
  {
    name: "Obsidian Copper",
    primary: "#111827",
    secondary: "#F5F5F4",
    accent: "#C2410C",
    surface: "#FFFFFF",
  },
  {
    name: "Noir Gold",
    primary: "#F5F5F4",
    secondary: "#1C1917",
    accent: "#D97706",
    surface: "#0A0A0A",
  },
  {
    name: "Atelier Sage",
    primary: "#14342B",
    secondary: "#EAE5DA",
    accent: "#B45309",
    surface: "#F8F6F1",
  },
];
const PRODUCT_CARDS = [
  { id: "superstore", label: "01 Superstore" },
  { id: "luxury", label: "02 Luxury Atelier" },
  { id: "bento_grid", label: "03 Bento Sculpted" },
  { id: "cyber_tech", label: "04 Cyber Tech" },
];
const FLASH_STYLES = [
  { id: "kinetic_deal_rail", label: "01 Deal Rail" },
  { id: "editorial_spotlight_drop", label: "02 Split Drop" },
];
const PROMO_STYLES = [
  { id: "split_editorial_cta", label: "01 Split CTA" },
  { id: "cinematic_fullbleed_cta", label: "02 Fullbleed" },
  { id: "dual_bento_promos", label: "03 Dual Bento" },
];
const FOOTER_STYLES = [
  { id: "editorial_flagship", label: "01 Editorial" },
  { id: "minimal_atelier", label: "02 Minimal" },
];
const PDP_MODES = [
  { id: "quick_view_modal", label: "01 Modal" },
  { id: "side_drawer", label: "02 Drawer" },
  { id: "full_page", label: "03 Full Page" },
];
const CART_MODES = [
  { id: "slide_drawer", label: "01 Slide Drawer" },
  { id: "dynamic_island", label: "02 Dynamic Island" },
  { id: "header_popover", label: "03 Luxury Popover" },
  { id: "glass_modal", label: "04 Glass Modal" },
];
const CHECKOUT_MODES = [
  { id: "split_view", label: "01 Split 70/30" },
  { id: "progressive_accordion", label: "02 Accordion" },
  { id: "tabbed_card", label: "03 App Tabs" },
];
const SUCCESS_MODES = [
  { id: "paper_receipt", label: "01 3D Receipt" },
  { id: "bento_tracker", label: "02 Bento Map" },
  { id: "glass_upsell", label: "03 60s Upsell" },
];
const TRACKING_MODES = [
  { id: "minimal_card", label: "01 Apple Card" },
  { id: "boarding_pass", label: "02 Boarding Pass" },
];

export function DesignStudioDock() {
  const [open, setOpen] = useState(false);
  const { store, setStore } = useStore();
  const { locale, setLocale } = useLocale();
  const isHeroMode = store.ui.landingPage.heroEngine === "single_image_banner";

  const patchLayout = (key, value) =>
    setStore((prev) => ({
      ...prev,
      ui: {
        ...prev.ui,
        ...(key === "flashSaleStyle" ? { previewDemoFlashDeals: true } : {}),
        layouts: { ...prev.ui.layouts, [key]: value },
      },
    }));

  const setEngine = (engine) =>
    setStore((prev) => ({
      ...prev,
      ui: {
        ...prev.ui,
        landingPage: { ...prev.ui.landingPage, heroEngine: engine },
      },
    }));

  const patchGlobal = (key, value) =>
    setStore((prev) => ({
      ...prev,
      ui: {
        ...prev.ui,
        globalStyles: { ...prev.ui.globalStyles, [key]: value },
      },
    }));

  const setDemoCount = (count) =>
    setStore((prev) => ({
      ...prev,
      ui: { ...prev.ui, previewDemoCategoryCount: count },
    }));

  const applyPalette = (p) =>
    setStore((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        primary: p.primary,
        secondary: p.secondary,
        accent: p.accent,
        surface: p.surface,
        ink: getContrastInk(p.surface),
        onPrimary: getContrastInk(p.primary),
        onAccent: getContrastInk(p.accent),
      },
    }));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="sf-surface fixed bottom-20 inset-e-4 z-50 inline-flex h-10 items-center gap-2 rounded-full border border-border-strong px-4 text-xs font-medium text-ink transition-transform hover:scale-[1.03] active:scale-95 md:bottom-5 md:inset-e-5 cursor-pointer"
      >
        <SlidersHorizontal className="size-3.5 text-accent" />
        <span>Live Studio</span>
      </button>

      <SlideOverDrawer
        open={open}
        onClose={() => setOpen(false)}
        side="end"
        title="Storefront Design Studio"
        widthClass="w-[min(24rem,92vw)]"
      >
        <div className="space-y-2 border-t border-border-subtle pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Step 5 · Checkout, Success & Tracking
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {CHECKOUT_MODES.map((m) => (
              <Button
                key={m.id}
                size="sm"
                variant={
                  store.ui.layouts.checkoutStyle === m.id ? "accent" : "outline"
                }
                onClick={() => patchLayout("checkoutStyle", m.id)}
              >
                {m.label}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {SUCCESS_MODES.map((m) => (
              <Button
                key={m.id}
                size="sm"
                variant={
                  store.ui.layouts.orderSuccessStyle === m.id
                    ? "primary"
                    : "outline"
                }
                onClick={() => patchLayout("orderSuccessStyle", m.id)}
              >
                {m.label}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {TRACKING_MODES.map((m) => (
              <Button
                key={m.id}
                size="sm"
                variant={
                  store.ui.layouts.trackingStyle === m.id ? "accent" : "outline"
                }
                onClick={() => patchLayout("trackingStyle", m.id)}
              >
                {m.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-border-subtle pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Step 4 · 4-Way Modern Cart Engine
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CART_MODES.map((mode) => (
              <Button
                key={mode.id}
                size="sm"
                variant={
                  store.ui.layouts.cartStyle === mode.id ? "accent" : "outline"
                }
                onClick={() => patchLayout("cartStyle", mode.id)}
              >
                {mode.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-border-subtle pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Step 3 · 3-Way PDP Mode (Click Any Product)
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {PDP_MODES.map((mode) => (
              <Button
                key={mode.id}
                size="sm"
                variant={
                  store.ui.layouts.pdpStyle === mode.id ? "accent" : "outline"
                }
                onClick={() => patchLayout("pdpStyle", mode.id)}
              >
                {mode.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-border-subtle pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Step 2F · Flash Sale, Promo & Footer
          </p>
          <div className="grid grid-cols-2 gap-2">
            {FLASH_STYLES.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={
                  store.ui.layouts.flashSaleStyle === item.id
                    ? "accent"
                    : "outline"
                }
                onClick={() => patchLayout("flashSaleStyle", item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {PROMO_STYLES.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={
                  store.ui.layouts.promoBannerStyle === item.id
                    ? "primary"
                    : "outline"
                }
                onClick={() => patchLayout("promoBannerStyle", item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {FOOTER_STYLES.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={
                  store.ui.layouts.footerStyle === item.id
                    ? "accent"
                    : "outline"
                }
                onClick={() => patchLayout("footerStyle", item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Step 2E · Product Cards (4 VVIP DNAs)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {PRODUCT_CARDS.map((card) => (
              <Button
                key={card.id}
                size="sm"
                variant={
                  store.ui.layouts.productCardStyle === card.id
                    ? "accent"
                    : "outline"
                }
                onClick={() => patchLayout("productCardStyle", card.id)}
              >
                {card.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-6 pb-8">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Step 2D · Category Showcase (4 Variants)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((c) => (
                <Button
                  key={c.id}
                  size="sm"
                  variant={
                    store.ui.layouts.categoryStyle === c.id
                      ? "accent"
                      : "outline"
                  }
                  onClick={() => patchLayout("categoryStyle", c.id)}
                >
                  {c.label}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {DEMO_COUNTS.map((d) => (
                <Button
                  key={d.val}
                  size="sm"
                  variant={
                    store.ui.previewDemoCategoryCount === d.val
                      ? "primary"
                      : "secondary"
                  }
                  onClick={() => setDemoCount(d.val)}
                >
                  {d.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-border-subtle pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Global Finish & Button Shape
            </p>
            <div className="grid grid-cols-3 gap-2">
              {MATERIALS.map((mat) => (
                <Button
                  key={mat}
                  size="sm"
                  variant={
                    store.ui.globalStyles.surfaceStyle === mat
                      ? "primary"
                      : "outline"
                  }
                  onClick={() => patchGlobal("surfaceStyle", mat)}
                  className="capitalize"
                >
                  {mat}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              {BUTTON_SHAPES.map((shape) => (
                <Button
                  key={shape}
                  size="sm"
                  variant={
                    store.ui.globalStyles.buttonShape === shape
                      ? "accent"
                      : "outline"
                  }
                  onClick={() => patchGlobal("buttonShape", shape)}
                >
                  {shape.replace("_", " ")}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-border-subtle pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Hero OR Carousel (Strict XOR)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant={isHeroMode ? "primary" : "outline"}
                onClick={() => setEngine("single_image_banner")}
              >
                Hero
              </Button>
              <Button
                size="sm"
                variant={!isHeroMode ? "primary" : "outline"}
                onClick={() => setEngine("carousel")}
              >
                Carousel
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {(isHeroMode ? HEROES : CAROUSELS).map((item) => (
                <Button
                  key={item.id}
                  size="sm"
                  variant={
                    (isHeroMode
                      ? store.ui.layouts.heroStyle
                      : store.ui.layouts.carouselStyle) === item.id
                      ? "accent"
                      : "outline"
                  }
                  onClick={() =>
                    patchLayout(
                      isHeroMode ? "heroStyle" : "carouselStyle",
                      item.id,
                    )
                  }
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-border-subtle pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Header, Theme Palette & RTL
            </p>
            <div className="grid grid-cols-2 gap-2">
              {HEADERS.map((h) => (
                <Button
                  key={h.id}
                  size="sm"
                  variant={
                    store.ui.layouts.headerStyle === h.id
                      ? "primary"
                      : "outline"
                  }
                  onClick={() => patchLayout("headerStyle", h.id)}
                >
                  {h.label}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {PALETTES.map((p) => (
                <Button
                  key={p.name}
                  size="sm"
                  variant="secondary"
                  onClick={() => applyPalette(p)}
                >
                  {p.name}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {["en", "ur", "ar"].map((code) => (
                <Button
                  key={code}
                  size="sm"
                  variant={locale === code ? "primary" : "outline"}
                  onClick={() => setLocale(code)}
                >
                  {code.toUpperCase()}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </SlideOverDrawer>
    </>
  );
}
