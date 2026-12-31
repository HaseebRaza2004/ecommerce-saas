"use client";

import { usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useIsClient } from "@/hooks/useIsClient";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useCartPricing } from "@/hooks/useCartPricing";
import { useCartStore } from "@/store/useCartStore";
import { BottomSheet } from "@/components/ui";
import { CART_REGISTRY } from "./registry";
import { CartContentStack } from "./shared/CartContentStack";
import { FloatingCartPill } from "./shared/FloatingCartPill";

export function StorefrontCartShell() {
  const pathname = usePathname();
  const { store } = useStore();
  const { t } = useLocale();
  const isClient = useIsClient();
  const isMobile = useMediaQuery("(max-width: 767px)");

  const rawItems = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isOpen);
  const openCart = useCartStore((s) => s.openCart);
  const closeCart = useCartStore((s) => s.closeCart);
  const promoCode = useCartStore((s) => s.promoCode);
  const destination = useCartStore((s) => s.shippingDestination);

  const items = isClient ? rawItems : [];
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const isHiddenRoute = pathname?.includes("/checkout");

  const pricing = useCartPricing({
    items,
    promoCode,
    destination,
    enabled:
      isClient &&
      !store.geo.catalogueOnly &&
      !isHiddenRoute &&
      (isOpen || count > 0),
  });

  if (!isClient || store.geo.catalogueOnly || isHiddenRoute) {
    return null;
  }

  // Mobile-first auto-adaptation: 75% swipe-friendly BottomSheet
  if (isMobile) {
    return (
      <>
        {!isOpen ? (
          <FloatingCartPill
            count={count}
            total={pricing.finalTotal}
            onOpen={openCart}
          />
        ) : null}
        <BottomSheet
          open={isOpen}
          onClose={closeCart}
          title={`${t("cart.title")} (${count})`}
        >
          <CartContentStack
            items={items}
            pricing={pricing}
            onClose={closeCart}
          />
        </BottomSheet>
      </>
    );
  }

  const cartStyle = store.ui.layouts.cartStyle || "slide_drawer";
  const ActiveCart = CART_REGISTRY[cartStyle] || CART_REGISTRY.slide_drawer;

  return (
    <ActiveCart
      open={isOpen}
      onOpen={openCart}
      onClose={closeCart}
      items={items}
      count={count}
      pricing={pricing}
    />
  );
};