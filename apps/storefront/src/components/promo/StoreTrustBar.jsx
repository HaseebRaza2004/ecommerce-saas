"use client";

import { Lock, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function StoreTrustBar() {
  const { t } = useLocale();

  const pillars = [
    {
      icon: ShieldCheck,
      title: t("promo.trust.pinTitle"),
      body: t("promo.trust.pinBody"),
    },
    {
      icon: Truck,
      title: t("promo.trust.dispatchTitle"),
      body: t("promo.trust.dispatchBody"),
    },
    {
      icon: RotateCcw,
      title: t("promo.trust.returnsTitle"),
      body: t("promo.trust.returnsBody"),
    },
    {
      icon: Lock,
      title: t("promo.trust.checkoutTitle"),
      body: t("promo.trust.checkoutBody"),
    },
  ];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="sf-surface-muted flex flex-col gap-3 rounded-3xl p-5 text-start"
            >
              <Icon className="size-5 text-accent" strokeWidth={1.7} />
              <div className="space-y-1">
                <h3 className="font-heading text-sm font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {item.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};