"use client";

import { Megaphone } from "lucide-react";
import {
  STOREFRONT_CURRENCIES,
  STOREFRONT_LANGUAGES,
} from "@/lib/storefrontDefaults";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { R2ImageUploader } from "@/components/ui/R2ImageUploader";
import { Button } from "@/components/ui/Button";

export function StorefrontLayoutTab({ value, onPatch }) {
  const heroUrl = value.heroBanners?.[0] || "";

  return (
    <div className="space-y-4">
      <Card className="space-y-4 text-start">
        <h2 className="text-sm font-semibold text-ink">
          Category & Hero Layout
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {[
            {
              id: "visual_grid",
              title: "Visual Photo Grid",
              desc: "Daraz-style category image tiles.",
            },
            {
              id: "text_bar",
              title: "Minimal Text Bar",
              desc: "Luxury / Zero Lifestyle navbar strip.",
            },
          ].map((opt) => {
            const active = value.categoryDisplayStyle === opt.id;
            return (
              <Button
                key={opt.id}
                variant={active ? "menuItemActive" : "secondary"}
                size="auto"
                align="start"
                onClick={() => onPatch({ categoryDisplayStyle: opt.id })}
                className={`flex-col items-start gap-0.5 rounded-xl p-3.5 ${active ? "border-brand/40" : ""}`}
              >
                <span className="text-xs font-semibold text-ink">
                  {opt.title}
                </span>
                <span className="text-[11px] font-normal text-muted">
                  {opt.desc}
                </span>
              </Button>
            );
          })}
        </div>

        <R2ImageUploader
          label="Primary Hero Banner"
          value={heroUrl}
          onChange={(url) => onPatch({ heroBanners: url ? [url] : [] })}
          folder="banners"
          hint="Recommended 16:7 landscape WebP banner."
        />
      </Card>

      <Card className="space-y-3">
        <h2 className="text-start text-sm font-semibold text-ink">
          Interactive Storefront Features
        </h2>
        <ToggleSwitch
          label="Top Announcement Bar"
          description="Highlight shipping thresholds or flash offers."
          checked={value.showAnnouncementBar}
          onChange={(v) => onPatch({ showAnnouncementBar: v })}
        />
        {value.showAnnouncementBar && (
          <Input
            label="Announcement Text"
            icon={Megaphone}
            value={value.announcementText}
            onChange={(e) => onPatch({ announcementText: e.target.value })}
            placeholder="Free shipping on orders above PKR 5,000!"
          />
        )}
        <ToggleSwitch
          label="Quick-View Product Modal"
          description="Let buyers add variants without leaving the catalog grid."
          checked={value.enableQuickViewModal}
          onChange={(v) => onPatch({ enableQuickViewModal: v })}
        />
        <ToggleSwitch
          label="Floating WhatsApp Support Button"
          description="Direct customer inquiry button on storefront."
          checked={value.enableWhatsappFloatingButton}
          onChange={(v) => onPatch({ enableWhatsappFloatingButton: v })}
        />
      </Card>

      <Card className="space-y-4">
        <h2 className="text-start text-sm font-semibold text-ink">
          Localization & Currency
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Dropdown
            label="Base Currency"
            align="start"
            value={value.defaultCurrency}
            onChange={(v) => onPatch({ defaultCurrency: v })}
            options={STOREFRONT_CURRENCIES}
          />
          <Dropdown
            label="Default Language"
            align="start"
            value={value.defaultLanguage}
            onChange={(v) => onPatch({ defaultLanguage: v })}
            options={STOREFRONT_LANGUAGES}
          />
        </div>
        <ToggleSwitch
          label="Auto Geo-IP Display Currency"
          description="Display live 24h FX estimates based on visitor country."
          checked={value.enableAutoGeoCurrency}
          onChange={(v) => onPatch({ enableAutoGeoCurrency: v })}
        />
      </Card>
    </div>
  );
};