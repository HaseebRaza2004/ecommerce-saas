"use client";

import { Accordion } from "@/components/ui";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";

export function PdpSpecsAccordion({ product, activeVariant }) {
  const { store } = useStore();
  const { t } = useLocale();

  const specs = [
    { label: t("pdp.sku"), value: activeVariant.sku },
    { label: t("pdp.type"), value: product.productType },
    ...(activeVariant.weightGrams
      ? [{ label: t("pdp.weight"), value: `${activeVariant.weightGrams} g` }]
      : []),
    { label: t("pdp.delivery"), value: t("pdp.deliveryValue") },
  ];

  const items = [
    {
      id: "specs",
      title: t("pdp.specsTitle"),
      content: (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
          {specs.map((row) => (
            <div key={row.label} className="space-y-0.5">
              <dt className="text-ink-muted">{row.label}</dt>
              <dd className="font-medium capitalize text-ink tabular-nums">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      id: "shipping",
      title: t("pdp.shippingTitle"),
      content: (
        <p className="text-xs leading-relaxed text-ink-muted">
          {store.policies?.shippingPolicy?.slice(0, 260) ||
            t("pdp.shippingFallback")}
        </p>
      ),
    },
  ];

  return <Accordion items={items} allowMultiple />;
};