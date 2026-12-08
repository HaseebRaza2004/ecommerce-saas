"use client";

import { Store } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { STOREFRONT_FONTS, STOREFRONT_RADII } from "@/lib/storefrontDefaults";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { R2ImageUploader } from "@/components/ui/R2ImageUploader";
import { ColorSwatchInput } from "@/components/storefront/ColorSwatchInput";

export function StorefrontBrandTab({ value, onPatch }) {
  const { t } = useLocale();

  return (
    <div className="space-y-4">
      <Card className="space-y-4 text-start">
        <h2 className="text-sm font-semibold text-ink">{t("sfBrandCard")}</h2>
        <Input
          label={t("sfStoreName")}
          icon={Store}
          value={value.storeName}
          onChange={(e) => onPatch({ storeName: e.target.value })}
          placeholder="Electro Hub Official"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <R2ImageUploader
            label={t("sfLogo")}
            value={value.logoUrl}
            onChange={(url) => onPatch({ logoUrl: url })}
            folder="banners"
          />
          <R2ImageUploader
            label={t("sfFavicon")}
            value={value.faviconUrl}
            onChange={(url) => onPatch({ faviconUrl: url })}
            folder="banners"
          />
        </div>
      </Card>

      <Card className="space-y-4 text-start">
        <h2 className="text-sm font-semibold text-ink">{t("sfColorCard")}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ColorSwatchInput
            label={t("sfPrimary")}
            value={value.primaryColor}
            onChange={(c) => onPatch({ primaryColor: c })}
          />
          <ColorSwatchInput
            label={t("sfSurface")}
            value={value.secondaryColor}
            onChange={(c) => onPatch({ secondaryColor: c })}
          />
          <ColorSwatchInput
            label={t("sfAccent")}
            value={value.accentColor}
            onChange={(c) => onPatch({ accentColor: c })}
          />
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Dropdown
            label={t("sfFont")}
            align="start"
            value={value.fontFamily}
            onChange={(v) => onPatch({ fontFamily: v })}
            options={STOREFRONT_FONTS}
          />
          <Dropdown
            label={t("sfRadius")}
            align="start"
            value={value.borderRadius}
            onChange={(v) => onPatch({ borderRadius: v })}
            options={STOREFRONT_RADII}
          />
        </div>
      </Card>
    </div>
  );
};