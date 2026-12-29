"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { useToast } from "@/context/ToastContext";
import { useScrolled } from "@/hooks/useScrolled";
import {
  ANNOUNCEMENT_REGISTRY,
  HEADER_REGISTRY,
  MOBILE_NAV_REGISTRY,
} from "./registry";
import { MobileMenuDrawer } from "./shared/MobileMenuDrawer";
import { SpotlightSearchModal } from "./shared/SpotlightSearchModal";
import { useIsClient } from "@/hooks/useIsClient";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export function StorefrontHeaderShell({ categories = [], activeTab = "home" }) {
  const { store } = useStore();
  const { pushToast } = useToast();
  const scrolled = useScrolled(24);

  const [dismissedBar, setDismissedBar] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isClient = useIsClient();
  const rawCartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const rawWishlistCount = useWishlistStore((s) => s.productIds.length);
  const cartCount = isClient ? rawCartCount : 0;
  const wishlistCount = isClient ? rawWishlistCount : 0;

  useEffect(() => {
    const onKey = (e) => {
      if (
        e.key === "/" &&
        !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const AnnouncementBar =
    ANNOUNCEMENT_REGISTRY[store.ui.layouts.announcementStyle] ||
    ANNOUNCEMENT_REGISTRY.cta_pill_bar;
  const ActiveHeader =
    HEADER_REGISTRY[store.ui.layouts.headerStyle] ||
    HEADER_REGISTRY.floating_island;
  const ActiveMobileDock =
    MOBILE_NAV_REGISTRY[store.ui.layouts.mobileNavStyle] ||
    MOBILE_NAV_REGISTRY.floating_pill;

  const handleOpenCart = () => {
    pushToast({
      title: "Cart Engine Ready in Step 4",
      description: "Header cart trigger is live and wired.",
    });
  };

  return (
    <>
      {store.ui.showAnnouncementBar &&
      !dismissedBar &&
      store.ui.announcementText ? (
        <AnnouncementBar
          text={store.ui.announcementText}
          ctaLabel={store.ui.announcementCtaLabel}
          ctaHref={store.ui.announcementCtaHref}
          endsAt={store.ui.announcementEndsAt}
          onDismiss={() => setDismissedBar(true)}
        />
      ) : null}

      <ActiveHeader
        categories={categories}
        scrolled={scrolled}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={handleOpenCart}
      />

      <ActiveMobileDock
        activeTab={activeTab}
        cartCount={cartCount}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={handleOpenCart}
      />

      <MobileMenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        categories={categories}
      />

      <SpotlightSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
};