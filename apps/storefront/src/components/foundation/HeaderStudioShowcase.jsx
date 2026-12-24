"use client";

import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { Badge, Button, Card } from "@/components/ui";
import { getContrastInk } from "@/lib/themeTokens";

const ANNOUNCEMENTS = [
  { id: "ticker_marquee", label: "01 Marquee Ticker" },
  { id: "cta_pill_bar", label: "02 Sale Pill + CTA" },
  { id: "countdown_urgency", label: "03 Live Countdown" },
  { id: "minimal_glass", label: "04 Minimal Luxury" },
];

const HEADERS = [
  { id: "floating_island", label: "Floating Island (2026)" },
  { id: "luxury_center", label: "Luxury Center" },
  { id: "megastore", label: "Megastore Command" },
  { id: "split_editorial", label: "Split Editorial" },
];

const MOBILE_DOCKS = [
  { id: "floating_pill", label: "Floating Pill" },
  { id: "elevated_notch", label: "Elevated Notch" },
  { id: "topline_minimal", label: "Topline Minimal" },
];

const FONTS = ["Plus Jakarta Sans", "Inter", "DM Sans", "Playfair Display"];
const MOTIONS = ["expressive", "subtle", "minimal"];
const PALETTES = [
  {
    name: "Obsidian & Copper",
    primary: "#111827",
    secondary: "#F5F5F4",
    accent: "#C2410C",
    surface: "#FFFFFF",
  },
  {
    name: "Noir Editorial",
    primary: "#F5F5F4",
    secondary: "#1C1917",
    accent: "#D97706",
    surface: "#0C0A09",
  },
  {
    name: "Botanical Sand",
    primary: "#14342B",
    secondary: "#EDE9E0",
    accent: "#B45309",
    surface: "#FAF8F5",
  },
];

export function HeaderStudioShowcase() {
  const { store, setStore } = useStore();
  const { locale, setLocale } = useLocale();

  const patchLayout = (key, value) =>
    setStore((prev) => ({
      ...prev,
      ui: { ...prev.ui, layouts: { ...prev.ui.layouts, [key]: value } },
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
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 pt-10 pb-28 sm:px-6">
      <section className="space-y-3 border-b border-border-subtle pb-6 text-start">
        <Badge tone="softAccent">Step 2A · Navigation & Motion Studio</Badge>
        <h1 className="sf-heading-1 font-semibold text-ink">
          {store.storeName}
        </h1>
        <p className="max-w-2xl text-sm text-ink-muted">
          Switch variants live below, resize to mobile to inspect all 3 bottom
          docks, press{" "}
          <kbd className="rounded border border-border-strong px-1.5 py-0.5 font-mono text-xs text-ink">
            /
          </kbd>{" "}
          for Spotlight Search, and scroll to test sticky glass morphing.
        </p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-4 p-5">
          <h2 className="sf-heading-3 font-semibold">
            Announcement Bar (4 Variants)
          </h2>
          <div className="flex flex-wrap gap-2">
            {ANNOUNCEMENTS.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={
                  store.ui.layouts.announcementStyle === item.id
                    ? "primary"
                    : "outline"
                }
                onClick={() => patchLayout("announcementStyle", item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <h2 className="sf-heading-3 pt-2 font-semibold">
            Header Architecture (4 Variants)
          </h2>
          <div className="flex flex-wrap gap-2">
            {HEADERS.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={
                  store.ui.layouts.headerStyle === item.id
                    ? "primary"
                    : "outline"
                }
                onClick={() => patchLayout("headerStyle", item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <h2 className="sf-heading-3 pt-2 font-semibold">
            Mobile Bottom Dock (3 Variants · &lt; md)
          </h2>
          <div className="flex flex-wrap gap-2">
            {MOBILE_DOCKS.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={
                  store.ui.layouts.mobileNavStyle === item.id
                    ? "primary"
                    : "outline"
                }
                onClick={() => patchLayout("mobileNavStyle", item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="sf-heading-3 font-semibold">
            Theme Stress-Test & Motion
          </h2>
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
            {FONTS.map((font) => (
              <Button
                key={font}
                size="sm"
                variant={store.theme.fontFamily === font ? "accent" : "outline"}
                onClick={() =>
                  setStore((prev) => ({
                    ...prev,
                    theme: {
                      ...prev.theme,
                      fontFamily: font,
                      headingFont: font,
                      bodyFont: font,
                    },
                  }))
                }
              >
                {font}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {MOTIONS.map((m) => (
              <Button
                key={m}
                size="sm"
                variant={
                  store.ui.globalStyles.motionPreset === m ? "primary" : "ghost"
                }
                onClick={() =>
                  setStore((prev) => ({
                    ...prev,
                    ui: {
                      ...prev.ui,
                      globalStyles: {
                        ...prev.ui.globalStyles,
                        motionPreset: m,
                      },
                    },
                  }))
                }
              >
                Motion: {m}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-3">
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
        </Card>
      </div>

      {/* Scroll spacer to test sticky glass morphing cleanly */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <Card key={n} muted className="flex h-56 items-end p-5">
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
              Scroll Surface 0{n} · Sticky Header Preview
            </span>
          </Card>
        ))}
      </div>
    </main>
  );
};