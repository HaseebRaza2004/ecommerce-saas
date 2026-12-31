"use client";

import { Modal } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { CartContentStack } from "../shared/CartContentStack";
import { FloatingCartPill } from "../shared/FloatingCartPill";

export function GlassModalCart({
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

      <Modal
        open={open}
        onClose={onClose}
        title={`${t("cart.title")} (${count})`}
        maxWidth="max-w-3xl"
      >
        <CartContentStack
          items={items}
          pricing={pricing}
          twoColumn={items.length > 0}
          onClose={onClose}
        />
      </Modal>
    </>
  );
};