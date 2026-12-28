export function HeroJsonLd({ store }) {
  if (!store?.storeName) return null;
  const origin = store.domainUrl ? `https://${store.domainUrl}` : "";

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        name: store.storeName,
        ...(origin ? { url: origin } : {}),
        ...(store.theme?.logoUrl ? { logo: store.theme.logoUrl } : {}),
        ...(store.phone ? { telephone: store.phone } : {}),
      },
      {
        "@type": "WebSite",
        name: store.storeName,
        ...(origin ? { url: origin } : {}),
        potentialAction: {
          "@type": "SearchAction",
          target: `${origin}/shop?search={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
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