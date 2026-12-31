"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useWishlistStore } from "@/store/useWishlistStore";
import { BottomSheet, Modal, SlideOverDrawer } from "@/components/ui";
import { QuickViewPdpView } from "./variants/QuickViewPdpView";
import { SideDrawerPdpView } from "./variants/SideDrawerPdpView";
import { FullPagePdpView } from "./variants/FullPagePdpView";

export function InterceptedPdpOverlay({
  product,
  reviewsData = null,
  relatedProducts = [],
  breadcrumbs = [],
}) {
  const router = useRouter();
  const { store } = useStore();
  const { t } = useLocale();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const pdpStyle = store.ui.layouts.pdpStyle || "quick_view_modal";

  useEffect(() => {
    useWishlistStore.getState().trackViewed(product.slug);
  }, [product.slug]);

  const handleClose = () => router.back();

  if (pdpStyle === "full_page") {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-surface text-ink">
        <div className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border-subtle bg-surface-glass px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            <span>{t("common.back")}</span>
          </button>
          <span className="truncate text-xs font-medium text-ink-muted">
            {product.title}
          </span>
        </div>
        <FullPagePdpView
          product={product}
          reviewsData={reviewsData}
          relatedProducts={relatedProducts}
          breadcrumbs={breadcrumbs}
        />
      </div>
    );
  }

  if (isMobile) {
    return (
      <BottomSheet open onClose={handleClose} title={product.title}>
        <SideDrawerPdpView product={product} reviewsData={reviewsData} />
      </BottomSheet>
    );
  }

  if (pdpStyle === "side_drawer") {
    return (
      <SlideOverDrawer
        open
        onClose={handleClose}
        side="end"
        title={product.title}
        widthClass="w-full max-w-xl lg:w-[42vw]"
      >
        <SideDrawerPdpView product={product} reviewsData={reviewsData} />
      </SlideOverDrawer>
    );
  }

  return (
    <Modal
      open
      onClose={handleClose}
      title={t("pdp.quickViewTitle")}
      maxWidth="max-w-4xl"
    >
      <QuickViewPdpView product={product} reviewsData={reviewsData} />
    </Modal>
  );
};