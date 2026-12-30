"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { CountdownPillRow } from "../shared/CountdownPillRow";
import { FlashDealCard } from "../shared/FlashDealCard";

export function EditorialSpotlightDrop({ deals = [], countdown }) {
  const { t } = useLocale();

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Sticky Countdown Manifesto (4 Cols) */}
        <div className="sf-surface sf-border-beam flex flex-col justify-between gap-8 rounded-4xl bg-primary p-7 text-start text-on-primary sm:p-9 lg:col-span-4">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-on-primary/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em]">
              <span className="sf-radar-dot relative size-1.5 rounded-full bg-accent text-accent" />
              {t("flashSale.badge")}
            </span>

            <h2 className="sf-heading-2 font-semibold">
              {t("flashSale.title")}
            </h2>
            <p className="text-sm leading-relaxed opacity-80">
              {t("flashSale.subtitle")}
            </p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] opacity-70">
                {t("flashSale.endsIn")}
              </p>
              <CountdownPillRow countdown={countdown} compact />
            </div>

            <Link
              href="/shop?sale=true"
              className="sf-btn sf-sheen-btn inline-flex h-12 w-full items-center justify-center gap-2 bg-accent px-6 text-xs font-semibold uppercase tracking-[0.16em] text-on-accent"
            >
              <span>{t("flashSale.viewDeals")}</span>
              <ArrowUpRight className="size-4 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>

        {/* Right 2x2 High-Impact Deal Cards (8 Cols) */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {deals.slice(0, 4).map((deal) => (
            <FlashDealCard
              key={deal.product.id}
              deal={deal}
              className="bg-surface-muted"
            />
          ))}
        </div>
      </div>
    </section>
  );
};