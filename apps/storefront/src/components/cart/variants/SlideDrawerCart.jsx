"use client";

import { SlideOverDrawer } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { CartContentStack } from "../shared/CartContentStack";
import { FloatingCartPill } from "../shared/FloatingCartPill";

export function SlideDrawerCart({
  open,
  onOpen,
  onClose,
  items,
  count,
  pricing,
}) {
  const { t } = useLocale();

  return (
    <>
      {!open ? (
        <FloatingCartPill
          count={count}
          total={pricing.finalTotal}
          onOpen={onOpen}
        />
      ) : null}

      <SlideOverDrawer
        open={open}
        onClose={onClose}
        side="end"
        title={`${t("cart.title")} (${count})`}
        widthClass="w-full max-w-md lg:w-[34vw]"
      >
        <CartContentStack items={items} pricing={pricing} onClose={onClose} />
      </SlideOverDrawer>
    </>
  );
};