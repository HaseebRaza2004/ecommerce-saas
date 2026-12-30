export function FooterJsonLd({ store, categories = [] }) {
  if (!store?.storeName) return null;
  const origin = store.domainUrl ? `https://${store.domainUrl}` : "";
  const contact = store.policies?.contactDetails || {};
  const socialLinks = Object.values(contact.socialLinks || {}).filter(
    (u) => typeof u === "string" && u.startsWith("http"),
  );

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: store.storeName,
        ...(origin ? { url: origin } : {}),
        ...(store.theme?.logoUrl ? { logo: store.theme.logoUrl } : {}),
        ...(socialLinks.length ? { sameAs: socialLinks } : {}),
        ...(contact.email || contact.phone || store.phone
          ? {
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer service",
                ...(contact.phone || store.phone
                  ? { telephone: contact.phone || store.phone }
                  : {}),
                ...(contact.email ? { email: contact.email } : {}),
              },
            }
          : {}),
      },
      ...categories.slice(0, 6).map((cat) => ({
        "@type": "SiteNavigationElement",
        name: cat.name,
        url: origin
          ? `${origin}/category/${cat.slug}`
          : `/category/${cat.slug}`,
      })),
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};