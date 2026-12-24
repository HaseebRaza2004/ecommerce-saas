"use client";

import Link from "next/link";
import Image from "next/image";
import { useStore } from "@/context/StoreContext";

export function StoreLogo({ compact = false, className = "" }) {
  const { store } = useStore();
  const hasSafeLogo =
    typeof store.theme.logoUrl === "string" &&
    store.theme.logoUrl.startsWith("http") &&
    !/\.svg(?:\?|$)/i.test(store.theme.logoUrl);

  return (
    <Link
      href="/"
      aria-label={store.storeName}
      className={`inline-flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${className}`}
    >
      {hasSafeLogo ? (
        <Image
          src={store.theme.logoUrl}
          alt={store.storeName}
          width={compact ? 96 : 128}
          height={32}
          priority
          className="h-7 w-auto max-w-32 object-contain sm:h-8"
        />
      ) : (
        <span className="font-heading text-base font-semibold uppercase tracking-[0.18em] text-ink sm:text-lg">
          {store.storeName}
        </span>
      )}
    </Link>
  );
};