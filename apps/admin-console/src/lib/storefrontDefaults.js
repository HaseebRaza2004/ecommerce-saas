export const STOREFRONT_FONTS = Object.freeze([
  { value: "Plus Jakarta Sans", label: "Plus Jakarta Sans" },
  { value: "Inter", label: "Inter" },
  { value: "DM Sans", label: "DM Sans" },
  { value: "Playfair Display", label: "Playfair Display (Luxury)" },
]);

export const STOREFRONT_RADII = Object.freeze([
  { value: "0px", label: "Sharp (0px — Tech / Luxury)" },
  { value: "8px", label: "Balanced (8px — Modern)" },
  { value: "16px", label: "Soft (16px — Boutique)" },
  { value: "9999px", label: "Pill (Full Rounded)" },
]);

export const STOREFRONT_CURRENCIES = Object.freeze([
  { value: "PKR", label: "PKR — Pakistani Rupee" },
  { value: "USD", label: "USD — US Dollar" },
  { value: "AED", label: "AED — UAE Dirham" },
  { value: "SAR", label: "SAR — Saudi Riyal" },
  { value: "GBP", label: "GBP — British Pound" },
  { value: "EUR", label: "EUR — Euro" },
]);

export const STOREFRONT_LANGUAGES = Object.freeze([
  { value: "en", label: "English (LTR)" },
  { value: "ar", label: "Arabic (RTL)" },
  { value: "ur", label: "Urdu (RTL)" },
]);

export function normalizeStorefrontState(data, fallbackName = "") {
  const tc = data?.theme_config || {};
  const ui = data?.ui_components || {};
  const loc = data?.localization || {};
  const pol = data?.policies || {};
  const contact = pol.contactDetails || {};
  const social = contact.socialLinks || {};

  return {
    themeState: {
      storeName: data?.store_name || fallbackName || "",
      primaryColor: tc.primaryColor || "#0F766E",
      secondaryColor: tc.secondaryColor || "#F9FAFB",
      accentColor: tc.accentColor || "#F97316",
      fontFamily: tc.fontFamily || "Plus Jakarta Sans",
      logoUrl: tc.logoUrl || "",
      faviconUrl: tc.faviconUrl || "",
      borderRadius: tc.borderRadius || "8px",
      categoryDisplayStyle: ui.categoryDisplayStyle || "visual_grid",
      showAnnouncementBar: Boolean(ui.showAnnouncementBar),
      announcementText: ui.announcementText || "",
      heroBanners: Array.isArray(ui.heroBanners) ? ui.heroBanners : [],
      enableQuickViewModal: ui.enableQuickViewModal !== false,
      enableWhatsappFloatingButton: Boolean(ui.enableWhatsappFloatingButton),
      defaultCurrency: loc.defaultCurrency || "PKR",
      defaultLanguage: loc.defaultLanguage || "en",
      enableAutoGeoCurrency: Boolean(loc.enableAutoGeoCurrency),
    },
    policiesState: {
      privacyPolicy: pol.privacyPolicy || "",
      termsOfService: pol.termsOfService || "",
      refundPolicy: pol.refundPolicy || "",
      shippingPolicy: pol.shippingPolicy || "",
      faqs: Array.isArray(pol.faqs) ? pol.faqs : [],
      email: contact.email || "",
      phone: contact.phone || "",
      whatsapp: contact.whatsapp || "",
      address: contact.address || "",
      workingHours: contact.workingHours || "",
      instagram: social.instagram || "",
      facebook: social.facebook || "",
      tiktok: social.tiktok || "",
      youtube: social.youtube || "",
    },
  };
}

export function buildThemePayload(s) {
  return {
    storeName: s.storeName.trim(),
    themeConfig: {
      primaryColor: s.primaryColor,
      secondaryColor: s.secondaryColor,
      accentColor: s.accentColor,
      fontFamily: s.fontFamily,
      borderRadius: s.borderRadius,
      ...(s.logoUrl ? { logoUrl: s.logoUrl } : {}),
      ...(s.faviconUrl ? { faviconUrl: s.faviconUrl } : {}),
    },
    uiComponents: {
      categoryDisplayStyle: s.categoryDisplayStyle,
      showAnnouncementBar: s.showAnnouncementBar,
      announcementText: s.announcementText.trim(),
      heroBanners: s.heroBanners.filter(Boolean),
      enableQuickViewModal: s.enableQuickViewModal,
      enableWhatsappFloatingButton: s.enableWhatsappFloatingButton,
    },
    localization: {
      defaultCurrency: s.defaultCurrency,
      defaultLanguage: s.defaultLanguage,
      enableAutoGeoCurrency: s.enableAutoGeoCurrency,
    },
  };
}

export function buildPoliciesPayload(p) {
  const socialLinks = {};
  if (p.instagram.trim()) socialLinks.instagram = p.instagram.trim();
  if (p.facebook.trim()) socialLinks.facebook = p.facebook.trim();
  if (p.tiktok.trim()) socialLinks.tiktok = p.tiktok.trim();
  if (p.youtube.trim()) socialLinks.youtube = p.youtube.trim();

  return {
    privacyPolicy: p.privacyPolicy.trim(),
    termsOfService: p.termsOfService.trim(),
    refundPolicy: p.refundPolicy.trim(),
    shippingPolicy: p.shippingPolicy.trim(),
    faqs: p.faqs
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
      .filter((f) => f.question && f.answer),
    contactDetails: {
      ...(p.email.trim() ? { email: p.email.trim() } : {}),
      ...(p.phone.trim() ? { phone: p.phone.trim() } : {}),
      ...(p.whatsapp.trim() ? { whatsapp: p.whatsapp.trim() } : {}),
      ...(p.address.trim() ? { address: p.address.trim() } : {}),
      ...(p.workingHours.trim() ? { workingHours: p.workingHours.trim() } : {}),
      socialLinks,
    },
  };
};