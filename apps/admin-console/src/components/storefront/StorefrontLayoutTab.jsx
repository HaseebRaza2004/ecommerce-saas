"use client";

import { Megaphone } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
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
  const { t } = useLocale();
  const heroUrl = value.heroBanners?.[0] || "";

  return (
    <div className="space-y-4">
      <Card className="space-y-4 text-start">
        <h2 className="text-sm font-semibold text-ink">{t("sfLayoutCard")}</h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {[
            {
              id: "visual_grid",
              title: t("sfVisualGrid"),
              desc: t("sfVisualGridDesc"),
            },
            { id: "text_bar", title: t("sfTextBar"), desc: t("sfTextBarDesc") },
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
          label={t("sfHeroBanner")}
          value={heroUrl}
          onChange={(url) => onPatch({ heroBanners: url ? [url] : [] })}
          folder="banners"
        />
      </Card>

      <Card className="space-y-3 text-start">
        <h2 className="text-sm font-semibold text-ink">
          {t("sfFeaturesCard")}
        </h2>
        <ToggleSwitch
          label={t("sfAnnouncement")}
          description={t("sfAnnouncementDesc")}
          checked={value.showAnnouncementBar}
          onChange={(v) => onPatch({ showAnnouncementBar: v })}
        />
        {value.showAnnouncementBar && (
          <Input
            label={t("sfAnnouncementText")}
            icon={Megaphone}
            value={value.announcementText}
            onChange={(e) => onPatch({ announcementText: e.target.value })}
          />
        )}
        <ToggleSwitch
          label={t("sfQuickView")}
          description={t("sfQuickViewDesc")}
          checked={value.enableQuickViewModal}
          onChange={(v) => onPatch({ enableQuickViewModal: v })}
        />
        <ToggleSwitch
          label={t("sfWhatsappBtn")}
          description={t("sfWhatsappBtnDesc")}
          checked={value.enableWhatsappFloatingButton}
          onChange={(v) => onPatch({ enableWhatsappFloatingButton: v })}
        />
      </Card>

      <Card className="space-y-4 text-start">
        <h2 className="text-sm font-semibold text-ink">{t("sfLocaleCard")}</h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Dropdown
            label={t("sfBaseCurrency")}
            align="start"
            value={value.defaultCurrency}
            onChange={(v) => onPatch({ defaultCurrency: v })}
            options={STOREFRONT_CURRENCIES}
          />
          <Dropdown
            label={t("sfDefaultLang")}
            align="start"
            value={value.defaultLanguage}
            onChange={(v) => onPatch({ defaultLanguage: v })}
            options={STOREFRONT_LANGUAGES}
          />
        </div>
        <ToggleSwitch
          label={t("sfAutoGeo")}
          description={t("sfAutoGeoDesc")}
          checked={value.enableAutoGeoCurrency}
          onChange={(v) => onPatch({ enableAutoGeoCurrency: v })}
        />
      </Card>
    </div>
  );
};