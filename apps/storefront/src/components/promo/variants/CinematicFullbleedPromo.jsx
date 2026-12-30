"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";

const FALLBACK_CINEMA_IMG =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85";

export function CinematicFullbleedPromo({ imageUrl }) {
  const { t } = useLocale();
  const { store } = useStore();
  const src = imageUrl || FALLBACK_CINEMA_IMG;

  return (
    <section className="mx-auto w-full max-w-360 px-3 py-8 sm:px-6 lg:py-12">
      <div className="relative flex min-h-95 items-center overflow-hidden rounded-4xl p-6 sm:min-h-110 sm:p-12 lg:p-16">
        <Image
          src={src}
          alt={store.storeName}
          fill
          sizes="(max-width: 768px) 100vw, 1440px"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/82 via-black/52 to-black/20 rtl:bg-linear-to-l"
        />

        <div className="relative z-10 max-w-xl space-y-5 text-start text-white">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-accent" />
            {t("promo.eyebrow")}
          </span>

          <h2 className="sf-heading-2 font-semibold text-white">
            {t("promo.title")}
          </h2>

          <p className="text-sm leading-relaxed text-white/80 sm:text-base">
            {t("promo.subtitle")}
          </p>

          <Link
            href="/shop"
            className="sf-btn sf-sheen-btn inline-flex h-12 items-center gap-2 bg-accent px-7 text-xs font-semibold uppercase tracking-[0.16em] text-on-accent"
          >
            <span>{t("promo.primaryCta")}</span>
            <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
};