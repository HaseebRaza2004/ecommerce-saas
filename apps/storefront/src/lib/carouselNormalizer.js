import { DEMO_CAMPAIGN_SLIDES } from "@/data/editorialDemo.data";

function isSafeRasterUrl(url) {
  if (typeof url !== "string" || !url.startsWith("http")) return false;
  return !/\.svg(?:\?|$)/i.test(url);
}

export function normalizeCarouselSlides({ store, categories = [] }) {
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
          title: idx === 0 ? storeName : cat?.name || `${storeName} Edition`,
          subtitle:
            store?.ui?.announcementText ||
            "Crafted flagship essentials delivered with verified precision.",
          ctaLabel: cat ? `Explore ${cat.name}` : "Explore Collection",
          ctaHref: cat?.slug ? `/category/${cat.slug}` : "/shop",
          meta: cat?.path || `Edition 0${idx + 1}`,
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
      };
    });
  }

  return DEMO_CAMPAIGN_SLIDES.map((slide, idx) => ({
    ...slide,
    eyebrow: idx === 0 ? `${storeName} · ${slide.eyebrow}` : slide.eyebrow,
  }));
};