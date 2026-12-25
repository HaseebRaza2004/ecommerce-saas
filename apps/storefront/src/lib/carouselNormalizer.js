function isSafeRasterUrl(url) {
  if (typeof url !== "string" || !url.startsWith("http")) return false;
  return !/\.svg(?:\?|$)/i.test(url);
}

export function normalizeCarouselSlides({
  store,
  categories = [],
  products = [],
}) {
  const banners = Array.isArray(store?.ui?.heroBanners)
    ? store.ui.heroBanners
    : [];
  const storeName = store?.storeName || "Collection";

  if (banners.length > 0) {
    return banners.map((entry, idx) => {
      const cat = categories[idx];
      if (typeof entry === "string") {
        return {
          id: `banner-${idx}`,
          imageUrl: isSafeRasterUrl(entry) ? entry : "",
          eyebrow: cat?.name || `${storeName} · 0${idx + 1}`,
          title: idx === 0 ? storeName : cat?.name || `${storeName} Signature`,
          subtitle:
            store?.ui?.announcementText ||
            "Precision-crafted essentials delivered to your doorstep.",
          ctaLabel: cat ? `Shop ${cat.name}` : "Explore Collection",
          ctaHref: cat?.slug ? `/category/${cat.slug}` : "/shop",
          meta: cat?.path || `/collection-0${idx + 1}`,
          price: null,
        };
      }

      return {
        id: entry.id || `banner-${idx}`,
        imageUrl: isSafeRasterUrl(entry.imageUrl) ? entry.imageUrl : "",
        eyebrow: entry.eyebrow || cat?.name || storeName,
        title: entry.title || storeName,
        subtitle: entry.subtitle || "",
        ctaLabel: entry.ctaLabel || "Explore Collection",
        ctaHref: entry.ctaHref || "/shop",
        meta: entry.meta || "",
        price: entry.price ?? null,
      };
    });
  }

  // Fallback 1: Live merchant products from Express API (real photography + pricing)
  const productSlides = products
    .filter((p) => p?.title)
    .slice(0, 4)
    .map((p, idx) => {
      const img = Array.isArray(p.images) ? p.images.find(isSafeRasterUrl) : "";
      return {
        id: p.id || `prod-${idx}`,
        imageUrl: img || "",
        eyebrow: `0${idx + 1} · ${storeName}`,
        title: p.title,
        subtitle:
          typeof p.description === "string" && p.description.trim()
            ? p.description.trim().slice(0, 130)
            : "Curated from our live catalogue with verified quality.",
        ctaLabel: "View Piece",
        ctaHref: `/product/${p.slug || p.id}`,
        meta:
          p.productType === "digital" ? "Instant Digital" : "Express Dispatch",
        price: p.basePrice ?? null,
        compareAtPrice: p.compareAtPrice ?? null,
      };
    });

  if (productSlides.length > 0) return productSlides;

  // Fallback 2: Architectural editorial typography slides (0 broken images)
  const catSlides = categories.slice(0, 3).map((cat, idx) => ({
    id: cat.id || `cat-${idx}`,
    imageUrl: isSafeRasterUrl(cat.imageUrl) ? cat.imageUrl : "",
    eyebrow: `Collection 0${idx + 1}`,
    title: cat.name,
    subtitle: `Discover curated pieces inside ${cat.name} at ${storeName}.`,
    ctaLabel: `Explore ${cat.name}`,
    ctaHref: `/category/${cat.slug}`,
    meta: store?.domainUrl || "",
    price: null,
  }));

  if (catSlides.length > 0) return catSlides;

  return [
    {
      id: "editorial-01",
      imageUrl: "",
      eyebrow: `Season 2026 · ${storeName}`,
      title: `Designed for Modern Commerce`,
      subtitle:
        "Upload hero banners or products in your Admin Console — they stream here instantly.",
      ctaLabel: "Shop All",
      ctaHref: "/shop",
      meta: store?.domainUrl || "Signature Series",
      price: null,
    },
    {
      id: "editorial-02",
      imageUrl: "",
      eyebrow: "Curated Editions",
      title: "Craft, Clarity & Speed",
      subtitle:
        "Every color, font, material finish, and RTL layout adapts automatically.",
      ctaLabel: "Browse Catalogue",
      ctaHref: "/shop",
      meta: "Zero-Friction Checkout",
      price: null,
    },
    {
      id: "editorial-03",
      imageUrl: "",
      eyebrow: "Verified Dispatch",
      title: "Built to Convert Everywhere",
      subtitle:
        "Protected prepaid delivery PINs, live FX pricing, and instant tracking.",
      ctaLabel: "Track Order",
      ctaHref: "/track",
      meta: "Global Ready",
      price: null,
    },
  ];
};