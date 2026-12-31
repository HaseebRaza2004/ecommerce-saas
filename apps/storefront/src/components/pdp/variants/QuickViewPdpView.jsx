"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { PdpGallery } from "../shared/PdpGallery";
import { PdpVariantSelector } from "../shared/PdpVariantSelector";
import { PdpSpecsAccordion } from "../shared/PdpSpecsAccordion";

export function QuickViewPdpView({ product, reviewsData = null }) {
  const router = useRouter();
  const { t } = useLocale();
  const [activeVariant, setActiveVariant] = useState(() => product.variants[0]);

  const handleOpenFullPage = () => {
    const targetPath = `/product/${product.slug}`;
    if (window.location.pathname === targetPath) {
      window.location.reload();
      return;
    }
    router.push(targetPath);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <PdpGallery product={product} activeVariant={activeVariant} compact />

      <div className="flex flex-col justify-between gap-5">
        <div className="space-y-5">
          <PdpVariantSelector
            product={product}
            activeVariant={activeVariant}
            onSelectVariant={setActiveVariant}
            averageRating={reviewsData?.average_rating}
            totalReviews={reviewsData?.total_reviews}
            compact
          />
          <PdpSpecsAccordion product={product} activeVariant={activeVariant} />
        </div>

        <button
          type="button"
          onClick={handleOpenFullPage}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline cursor-pointer"
        >
          <span>{t("pdp.openFullPage")}</span>
          <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
        </button>
      </div>
    </div>
  );
};