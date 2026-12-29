export function ProductGridJsonLd({
  products = [],
  domainUrl = "",
  currency = "PKR",
}) {
  if (!products.length) return null;
  const origin = domainUrl ? `https://${domainUrl}` : "";

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Featured Products",
    numberOfItems: products.length,
    itemListElement: products.map((product, idx) => {
      const v = product.variants[0];
      const inStock = !product.trackInventory || (v?.stockCount ?? 0) > 0;
      return {
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Product",
          name: product.title,
          url: origin
            ? `${origin}/product/${product.slug}`
            : `/product/${product.slug}`,
          ...(product.primaryImage ? { image: product.primaryImage } : {}),
          sku: v?.sku || product.slug,
          offers: {
            "@type": "Offer",
            priceCurrency: currency,
            price: v?.price ?? 0,
            availability: inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
          ...(product.rating > 0 && product.reviewCount > 0
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: product.rating,
                  reviewCount: product.reviewCount,
                },
              }
            : {}),
        },
      };
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};