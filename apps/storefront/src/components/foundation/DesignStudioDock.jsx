"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { Button, SlideOverDrawer } from "@/components/ui";
import { getContrastInk } from "@/lib/themeTokens";

const MATERIALS = ["solid", "glass", "transparent"];
const CAROUSELS = [
  { id: "cinematic_editorial", label: "01 Cinematic Stage" },
  { id: "split_lookbook", label: "02 Split Lookbook" },
  { id: "depth_showcase", label: "03 Depth Deck" },
];
const HEADERS = [
  { id: "floating_island", label: "Floating Island" },
  { id: "luxury_center", label: "Luxury Center" },
  { id: "megastore", label: "Megastore" },
  { id: "split_editorial", label: "Split Editorial" },
];
const ANNOUNCEMENTS = [
  { id: "ticker_marquee", label: "Marquee" },
  { id: "cta_pill_bar", label: "Sale Pill" },
  { id: "countdown_urgency", label: "Countdown" },
  { id: "minimal_glass", label: "Minimal" },
];
const MOBILE_DOCKS = [
  { id: "floating_pill", label: "Pill" },
  { id: "elevated_notch", label: "Notch" },
  { id: "topline_minimal", label: "Topline" },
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
const FONTS = ["Plus Jakarta Sans", "Playfair Display", "DM Sans", "Inter"];

export function DesignStudioDock() {
  const [open, setOpen] = useState(false);
  const { store, setStore } = useStore();
  const { locale, setLocale } = useLocale();

  const patchLayout = (key, value) =>
    setStore((prev) => ({
      ...prev,
      ui: { ...prev.ui, layouts: { ...prev.ui.layouts, [key]: value } },
    }));

  const patchGlobal = (key, value) =>
    setStore((prev) => ({
      ...prev,
      ui: {
        ...prev.ui,
        globalStyles: { ...prev.ui.globalStyles, [key]: value },
      },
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
        className="sf-surface fixed bottom-20 inset-s-4 z-40 inline-flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-medium text-ink transition-transform hover:scale-[1.02] active:scale-95 md:bottom-5 cursor-pointer"
      >
        <SlidersHorizontal className="size-3.5 text-accent" />
        <span>Live Studio</span>
      </button>

      <SlideOverDrawer
        open={open}
        onClose={() => setOpen(false)}
        side="start"
        title="Storefront Design Studio"
        widthClass="w-[min(24rem,92vw)]"
      >
        <div className="space-y-6 pb-8">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Global Material Finish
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
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Carousel Engine (3 Variants)
            </p>
            <div className="flex flex-wrap gap-2">
              {CAROUSELS.map((c) => (
                <Button
                  key={c.id}
                  size="sm"
                  variant={
                    store.ui.layouts.carouselStyle === c.id
                      ? "primary"
                      : "outline"
                  }
                  onClick={() => patchLayout("carouselStyle", c.id)}
                >
                  {c.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Header & Announcement
            </p>
            <div className="flex flex-wrap gap-2">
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
              {ANNOUNCEMENTS.map((a) => (
                <Button
                  key={a.id}
                  size="sm"
                  variant={
                    store.ui.layouts.announcementStyle === a.id
                      ? "accent"
                      : "outline"
                  }
                  onClick={() => patchLayout("announcementStyle", a.id)}
                >
                  {a.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Mobile Bottom Dock (&lt; md)
            </p>
            <div className="flex flex-wrap gap-2">
              {MOBILE_DOCKS.map((m) => (
                <Button
                  key={m.id}
                  size="sm"
                  variant={
                    store.ui.layouts.mobileNavStyle === m.id
                      ? "primary"
                      : "outline"
                  }
                  onClick={() => patchLayout("mobileNavStyle", m.id)}
                >
                  {m.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-border-subtle pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Theme Palette, Font & RTL
            </p>
            <div className="flex flex-wrap gap-2">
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
              {FONTS.map((f) => (
                <Button
                  key={f}
                  size="sm"
                  variant={store.theme.fontFamily === f ? "accent" : "outline"}
                  onClick={() =>
                    setStore((prev) => ({
                      ...prev,
                      theme: {
                        ...prev.theme,
                        fontFamily: f,
                        headingFont: f,
                        bodyFont: f,
                      },
                    }))
                  }
                >
                  {f}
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
};