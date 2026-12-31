export function PlpJsonLd({
  domainUrl = "",
  pageTitle = "Shop",
  pagePath = "/shop",
  breadcrumbs = [],
}) {
  const origin = domainUrl ? `https://${domainUrl}` : "";

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: pageTitle,
        url: origin ? `${origin}${pagePath}` : pagePath,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((crumb, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: crumb.label,
          item: origin ? `${origin}${crumb.href}` : crumb.href,
        })),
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