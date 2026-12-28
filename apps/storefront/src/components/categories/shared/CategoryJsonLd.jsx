export function CategoryJsonLd({ categories = [], domainUrl = "" }) {
  if (!categories.length) return null;
  const origin = domainUrl ? `https://${domainUrl}` : "";

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Store Categories",
    numberOfItems: categories.length,
    itemListElement: categories.map((cat, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: cat.name,
      url: origin ? `${origin}/category/${cat.slug}` : `/category/${cat.slug}`,
      ...(cat.imageUrl ? { image: cat.imageUrl } : {}),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};