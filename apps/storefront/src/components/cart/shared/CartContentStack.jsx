"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button, EmptyState } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { FreeShippingMeter } from "./FreeShippingMeter";
import { CartLineItem } from "./CartLineItem";
import { CartPromoShippingBox } from "./CartPromoShippingBox";
import { CartTotalsDock } from "./CartTotalsDock";

export function CartContentStack({
  items = [],
  pricing,
  twoColumn = false,
  onClose,
}) {
  const { t } = useLocale();

  if (!items.length) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title={t("cart.emptyTitle")}
        description={t("cart.emptyBody")}
        action={
          <Link href="/shop" onClick={onClose}>
            <Button size="sm">{t("cart.continueShopping")}</Button>
          </Link>
        }
      />
    );
  }

  if (twoColumn) {
    return (
      <div className="grid gap-6 md:grid-cols-12">
        <div className="space-y-3 md:col-span-7">
          <FreeShippingMeter
            subtotal={pricing.subtotal}
            isFreeShipping={pricing.isFreeShipping}
            remaining={pricing.freeShippingRemaining}
            hasShippingQuote={Boolean(pricing.shippingData)}
          />
          <div className="max-h-[46dvh] space-y-2.5 overflow-y-auto pe-1">
            {items.map((item) => (
              <CartLineItem
                key={item.variantId}
                item={item}
                onNavigate={onClose}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 md:col-span-5">
          <CartPromoShippingBox pricing={pricing} />
          <CartTotalsDock pricing={pricing} onCheckoutClick={onClose} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between gap-5">
      <div className="space-y-3.5">
        <FreeShippingMeter
          subtotal={pricing.subtotal}
          isFreeShipping={pricing.isFreeShipping}
          remaining={pricing.freeShippingRemaining}
          hasShippingQuote={Boolean(pricing.shippingData)}
        />
        <div className="space-y-2.5">
          {items.map((item) => (
            <CartLineItem
              key={item.variantId}
              item={item}
              onNavigate={onClose}
            />
          ))}
        </div>
        <CartPromoShippingBox pricing={pricing} />
      </div>

      <CartTotalsDock pricing={pricing} onCheckoutClick={onClose} />
    </div>
  );
};