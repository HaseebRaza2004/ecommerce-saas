"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

const IMG_A =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85";
const IMG_B =
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=85";

export function DualBentoPromos({ imageUrl }) {
  const { t } = useLocale();

  const cards = [
    {
      eyebrow: t("promo.dualA.eyebrow"),
      title: t("promo.dualA.title"),
      cta: t("promo.dualA.cta"),
      href: "/shop",
      img: imageUrl || IMG_A,
      tint: "sf-cat-tint-1",
    },
    {
      eyebrow: t("promo.dualB.eyebrow"),
      title: t("promo.dualB.title"),
      cta: t("promo.dualB.cta"),
      href: "/track",
      img: IMG_B,
      tint: "sf-cat-tint-2",
    },
  ];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="grid gap-5 md:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className={`sf-cat-card group relative flex min-h-70 flex-col justify-between overflow-hidden rounded-ss-[38px] rounded-ee-[38px] rounded-se-2xl rounded-es-2xl p-6 text-start sm:min-h-80 sm:p-8 ${card.tint}`}
          >
            <div className="relative z-10 max-w-[65%] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
                {card.eyebrow}
              </span>
              <h3 className="sf-heading-3 font-bold text-ink">{card.title}</h3>
            </div>

            <div className="relative z-10 pt-6">
              <span className="sf-btn sf-sheen-btn inline-flex h-10 items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.14em] text-on-primary">
                <span>{card.cta}</span>
                <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-4 inset-e-4 size-36 overflow-hidden rounded-2xl sm:size-44">
              <Image
                src={card.img}
                alt={card.title}
                fill
                sizes="200px"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-108"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};