"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";

const FALLBACK_PROMO_IMG =
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85";

export function SplitEditorialPromo({ imageUrl }) {
  const { t } = useLocale();
  const { store } = useStore();
  const src = imageUrl || FALLBACK_PROMO_IMG;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="sf-surface-muted sf-border-beam relative grid items-center gap-8 overflow-hidden rounded-[36px] p-6 sm:p-10 lg:grid-cols-12 lg:p-14">
        <div
          aria-hidden="true"
          className="sf-aura-breathe pointer-events-none absolute -inset-s-20 bottom-0 size-80 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--primary) 22%, transparent), transparent 70%)",
          }}
        />

        <div className="relative z-10 space-y-5 text-start lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            <Sparkles className="size-3.5" />
            {t("promo.eyebrow")}
          </span>

          <h2 className="sf-heading-2 font-semibold text-ink">
            {t("promo.title")}
          </h2>

          <p className="max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
            {t("promo.subtitle")}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/shop"
              className="sf-btn sf-sheen-btn inline-flex h-12 items-center gap-2 bg-primary px-7 text-xs font-semibold uppercase tracking-[0.16em] text-on-primary transition-transform active:scale-[0.98]"
            >
              <span>{t("promo.primaryCta")}</span>
              <ArrowUpRight className="size-4 rtl:-scale-x-100" />
            </Link>
            <Link
              href="/track"
              className="sf-btn sf-surface inline-flex h-12 items-center px-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink"
            >
              {t("promo.secondaryCta")}
            </Link>
          </div>
        </div>

        <div className="relative z-10 lg:col-span-6">
          <div className="relative aspect-16/10 w-full overflow-hidden rounded-3xl bg-surface">
            <Image
              src={src}
              alt={store.storeName}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
};