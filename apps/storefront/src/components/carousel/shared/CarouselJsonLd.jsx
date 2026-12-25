export function CarouselJsonLd({ slides = [], domainUrl = "" }) {
  if (!slides.length) return null;
  const origin = domainUrl ? `https://${domainUrl}` : "";

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Featured Storefront Showcase",
    numberOfItems: slides.length,
    itemListElement: slides.map((slide, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: slide.title,
      url: origin
        ? `${origin}${slide.ctaHref || "/shop"}`
        : slide.ctaHref || "/shop",
      ...(slide.imageUrl ? { image: slide.imageUrl } : {}),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};