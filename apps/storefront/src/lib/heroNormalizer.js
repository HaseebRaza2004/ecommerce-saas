import { DEMO_HERO_CONTENT } from "@/data/editorialDemo.data";

function isSafeRasterUrl(url) {
  if (typeof url !== "string" || !url.startsWith("http")) return false;
  return !/\.svg(?:\?|$)/i.test(url);
}

function extractBannerUrl(entry) {
  if (typeof entry === "string" && isSafeRasterUrl(entry)) return entry;
  if (entry && typeof entry === "object" && isSafeRasterUrl(entry.imageUrl)) {
    return entry.imageUrl;
  }
  return "";
}

export function normalizeHeroData({ store, categories = [] }) {
  const banners = Array.isArray(store?.ui?.heroBanners)
    ? store.ui.heroBanners
    : [];
  const firstBannerObj =
    banners[0] && typeof banners[0] === "object" ? banners[0] : {};

  const primaryUrl = extractBannerUrl(banners[0]);
  const secondaryUrl = extractBannerUrl(banners[1]);
  const tertiaryUrl = extractBannerUrl(banners[2]);

  const storeName = store?.storeName || "Flagship Store";

  const trifoldCards = DEMO_HERO_CONTENT.trifoldCards.map((fallback, idx) => {
    const bannerUrl = extractBannerUrl(banners[idx]);
    const cat = categories[idx];
    return {
      id: cat?.id || fallback.id,
      title: cat?.name || fallback.title,
      tag: fallback.tag,
      href: cat?.slug ? `/category/${cat.slug}` : fallback.href,
      imageUrl:
        bannerUrl ||
        (isSafeRasterUrl(cat?.imageUrl) ? cat.imageUrl : fallback.imageUrl),
    };
  });

  return {
    storeName,
    eyebrow:
      firstBannerObj.eyebrow || `${storeName} · ${DEMO_HERO_CONTENT.eyebrow}`,
    headlineLead: firstBannerObj.headlineLead || DEMO_HERO_CONTENT.headlineLead,
    headlineAccent:
      firstBannerObj.headlineAccent || DEMO_HERO_CONTENT.headlineAccent,
    subtitle:
      firstBannerObj.subtitle ||
      store?.ui?.announcementText ||
      DEMO_HERO_CONTENT.subtitle,
    primaryCtaLabel:
      firstBannerObj.ctaLabel || DEMO_HERO_CONTENT.primaryCtaLabel,
    primaryCtaHref: firstBannerObj.ctaHref || DEMO_HERO_CONTENT.primaryCtaHref,
    secondaryCtaLabel: DEMO_HERO_CONTENT.secondaryCtaLabel,
    secondaryCtaHref: DEMO_HERO_CONTENT.secondaryCtaHref,
    offerBadgeLabel: DEMO_HERO_CONTENT.offerBadgeLabel,
    offerBadgeValue: DEMO_HERO_CONTENT.offerBadgeValue,
    mainImageUrl: primaryUrl || DEMO_HERO_CONTENT.mainImageUrl,
    portraitImageUrl:
      secondaryUrl || primaryUrl || DEMO_HERO_CONTENT.portraitImageUrl,
    accentImageUrl: tertiaryUrl || trifoldCards[2].imageUrl,
    trifoldCards,
    metrics: DEMO_HERO_CONTENT.metrics,
    socialProofCount: DEMO_HERO_CONTENT.socialProofCount,
    socialProofAvatars: DEMO_HERO_CONTENT.socialProofAvatars,
  };
};