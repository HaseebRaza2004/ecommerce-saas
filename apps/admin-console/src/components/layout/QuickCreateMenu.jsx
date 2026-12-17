"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  Plus,
  Settings,
  Store,
  Users,
  ShoppingBag,
  CreditCard,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { Button } from "@/components/ui/Button";

export function QuickCreateMenu() {
  const router = useRouter();
  const { can } = useAuth();
  const { t } = useLocale();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target))
        setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const actions = [
    can("payments.manage", "logistics.manage") && {
      label: t("navPayments"),
      meta: t("opsPageSub"),
      href: "/payments",
      icon: CreditCard,
    },
    can("orders.view", "orders.verify_delivery") && {
      label: t("navOrders"),
      meta: t("ordPageSub"),
      href: "/orders",
      icon: ShoppingBag,
    },
    can("products.manage", "promotions.manage") && {
      label: t("navCatalog"),
      meta: t("catHubSub"),
      href: "/products",
      icon: Package,
    },
    can("storefront.manage") && {
      label: t("navStorefront"),
      meta: t("sfSub"),
      href: "/storefront",
      icon: Store,
    },
    can("staff.view") && {
      label: t("navStaff"),
      meta: t("staffSub"),
      href: "/staff",
      icon: Users,
    },
    {
      label: t("navSettings"),
      meta: t("settingsSub"),
      href: "/settings",
      icon: Settings,
    },
  ].filter(Boolean);

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="primary"
        size="sm"
        onClick={() => setOpen((p) => !p)}
        className="h-9.5 rounded-full px-3.5 text-xs shadow-xs"
      >
        <Plus className="size-3.5 shrink-0" />
        <span className="hidden sm:inline">{t("quickAction")}</span>
      </Button>

      {open && (
        <div className="animate-fade-in absolute inset-e-0 top-full z-50 mt-2 w-68 rounded-2xl border border-line bg-surface p-1.5 text-start shadow-xl">
          <p className="px-2.5 py-1.5 text-[10px] font-semibold tracking-wider uppercase text-muted">
            {t("quickJump")}
          </p>
          {actions.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.href}
                variant="menuItem"
                size="auto"
                align="start"
                onClick={() => {
                  router.push(item.href);
                  setOpen(false);
                }}
                className="w-full gap-2.5 rounded-xl px-2.5 py-2"
              >
                <span className="flex size-7.5 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Icon className="size-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-ink">
                    {item.label}
                  </span>
                  <span className="block truncate text-[11px] font-normal text-muted">
                    {item.meta}
                  </span>
                </span>
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
