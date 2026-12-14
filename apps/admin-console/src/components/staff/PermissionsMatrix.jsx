"use client";

import { RotateCcw } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { Button } from "@/components/ui/Button";

const PERMISSION_GROUPS = [
  {
    id: "ops",
    titleKey: "permGroupOps",
    keys: [
      "analytics.view",
      "orders.view",
      "orders.manage",
      "orders.verify_delivery",
      "pos.access",
    ],
  },
  {
    id: "catalog",
    titleKey: "permGroupCatalog",
    keys: [
      "products.manage",
      "promotions.manage",
      "logistics.manage",
      "reviews.manage",
    ],
  },
  {
    id: "sensitive",
    titleKey: "permGroupSensitive",
    keys: ["storefront.manage", "payments.manage"],
  },
  {
    id: "team",
    titleKey: "permGroupTeam",
    keys: [
      "staff.view",
      "staff.create",
      "staff.edit",
      "staff.block",
      "staff.delete",
    ],
  },
];

const PERM_LABELS = Object.freeze({
  "analytics.view": "Dashboard KPIs & Analytics",
  "orders.view": "View Store Orders",
  "orders.manage": "Update Order Status & Tracking",
  "orders.verify_delivery": "Verify 6-Digit Delivery PIN / QR",
  "pos.access": "POS Terminal & Cart",
  "products.manage": "Products, Categories & R2 Media",
  "promotions.manage": "Promo Codes & Sales",
  "logistics.manage": "Couriers & Shipping Zones",
  "reviews.manage": "Moderate & Reply to Reviews",
  "storefront.manage": "Storefront Theme & Legal Policies",
  "payments.manage": "Bank QR & BYOK Payment Vault",
  "staff.view": "View Staff Directory",
  "staff.create": "Add New Staff",
  "staff.edit": "Edit Staff Details",
  "staff.block": "Block / Unblock Staff",
  "staff.delete": "Delete Staff Permanently",
});

export function PermissionsMatrix({
  roleDefaults = {},
  overrides = {},
  onToggle,
  onReset,
}) {
  const { t } = useLocale();
  const effective = { ...roleDefaults, ...overrides };

  return (
    <div className="space-y-4 border-t border-line pt-4 text-start">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-ink">
            {t("permMatrixTitle")}
          </p>
          <p className="text-[11px] text-muted">{t("permMatrixSub")}</p>
        </div>
        <Button
          variant="secondary"
          size="xs"
          onClick={onReset}
          className="rounded-full"
        >
          <RotateCcw className="size-3" />
          <span>{t("permResetBtn")}</span>
        </Button>
      </div>

      {PERMISSION_GROUPS.map((group) => (
        <div key={group.id} className="space-y-2">
          <p className="text-[10px] font-semibold tracking-wider uppercase text-muted">
            {t(group.titleKey)}
          </p>
          <div className="space-y-2">
            {group.keys.map((key) => (
              <ToggleSwitch
                key={key}
                label={PERM_LABELS[key] || key}
                description={key}
                checked={Boolean(effective[key])}
                onChange={(val) => onToggle(key, val)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};