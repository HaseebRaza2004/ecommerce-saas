export function PdpJsonLd({
  product,
  reviewsData = null,
  domainUrl = "",
  currency = "PKR",
  breadcrumbs = [],
}) {
  if (!product) return null;
  const origin = domainUrl ? `https://${domainUrl}` : "";
  const primaryVariant = product.variants[0];
  const inStock =
    !product.trackInventory || (primaryVariant?.stockCount ?? 0) > 0;

  const totalReviews = Number(
    reviewsData?.total_reviews ?? product.reviewCount ?? 0,
  );
  const avgRating = Number(reviewsData?.average_rating ?? product.rating ?? 0);
  const reviewList = Array.isArray(reviewsData?.reviews)
    ? reviewsData.reviews.slice(0, 5)
    : [];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((b, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: b.label,
          item: origin ? `${origin}${b.href}` : b.href,
        })),
      },
      {
        "@type": "Product",
        name: product.title,
        description: product.description || product.title,
        sku: primaryVariant?.sku || product.slug,
        ...(product.primaryImage ? { image: [product.primaryImage] } : {}),
        offers: {
          "@type": "Offer",
          url: origin
            ? `${origin}/product/${product.slug}`
            : `/product/${product.slug}`,
          priceCurrency: currency,
          price: primaryVariant?.price ?? 0,
          availability: inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        },
        ...(totalReviews > 0 && avgRating > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: avgRating,
                reviewCount: totalReviews,
              },
            }
          : {}),
        ...(reviewList.length > 0
          ? {
              review: reviewList.map((r) => ({
                "@type": "Review",
                reviewRating: {
                  "@type": "Rating",
                  ratingValue: r.rating,
                  bestRating: 5,
                },
                author: {
                  "@type": "Person",
                  name: r.customerName || "Verified Buyer",
                },
                reviewBody: r.comment || "",
              })),
            }
          : {}),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};