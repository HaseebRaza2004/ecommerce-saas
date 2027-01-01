const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const FONT_VAR_MAP = Object.freeze({
  "Plus Jakarta Sans": "var(--font-plus-jakarta)",
  Inter: "var(--font-inter)",
  "DM Sans": "var(--font-dm-sans)",
  "Playfair Display": "var(--font-playfair)",
});

const VALID_RADII = new Set(["0px", "4px", "8px", "12px", "16px", "9999px"]);
const VALID_LANGS = new Set(["en", "ar", "ur"]);
const VALID_BUTTON_SHAPES = new Set(["sharp", "fully_rounded", "ghost"]);
const VALID_INPUT_BORDERS = new Set(["flat", "rounded", "minimal_bottom_line"]);
const VALID_MOTIONS = new Set(["minimal", "subtle", "expressive"]);
const VALID_SURFACES = new Set(["solid", "glass", "transparent"]);
const VALID_CAROUSELS = new Set([
  "cinematic_editorial",
  "split_lookbook",
  "depth_showcase",
]);

const VALID_HEROES = new Set([
  "architectural_editorial",
  "centered_trifold",
  "campaign_spotlight",
  "bento_atelier",
]);

const VALID_CATEGORY_STYLES = new Set([
  "kinetic_accordion_bento",
  "editorial_portraits",
  "spotlight_story_strip",
  "text_bar_interactive",
]);

const VALID_CARD_STYLES = new Set([
  "superstore",
  "luxury",
  "bento_grid",
  "cyber_tech",
]);

const VALID_FLASH_STYLES = new Set([
  "kinetic_deal_rail",
  "editorial_spotlight_drop",
]);
const VALID_PROMO_STYLES = new Set([
  "split_editorial_cta",
  "cinematic_fullbleed_cta",
  "dual_bento_promos",
]);
const VALID_FOOTER_STYLES = new Set(["editorial_flagship", "minimal_atelier"]);
const VALID_PDP_STYLES = new Set([
  "full_page",
  "quick_view_modal",
  "side_drawer",
]);
const VALID_CART_STYLES = new Set([
  "slide_drawer",
  "dynamic_island",
  "header_popover",
  "glass_modal",
]);
const VALID_CHECKOUT_STYLES = new Set([
  "split_view",
  "progressive_accordion",
  "tabbed_card",
]);
const VALID_SUCCESS_STYLES = new Set([
  "paper_receipt",
  "bento_tracker",
  "glass_upsell",
]);
const VALID_TRACKING_STYLES = new Set(["minimal_card", "boarding_pass"]);

function safeHex(value, fallback) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return HEX_COLOR_REGEX.test(trimmed) ? trimmed : fallback;
}

function hexToRgb(hex) {
  const raw = hex.replace("#", "");
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((c) => c + c)
          .join("")
      : raw;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function getContrastInk(bgHex) {
  const { r, g, b } = hexToRgb(safeHex(bgHex, "#111827"));
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? "#0B0F19" : "#FFFFFF";
}

function inferButtonShape(radius, explicitShape) {
  if (VALID_BUTTON_SHAPES.has(explicitShape)) return explicitShape;
  if (radius === "0px") return "sharp";
  // if (radius === "9999px") return "fully_rounded";
  return "fully_rounded";
}

export function normalizeStoreBootstrap(raw) {
  const theme = raw?.theme_config || {};
  const nestedColors = theme.colors || {};
  const nestedType = theme.typography || {};
  const ui = raw?.ui_components || {};
  const layouts = ui.layouts || {};
  const globalStyles = ui.global_styles || {};
  const landing = ui.landing_page || {};
  const loc = raw?.localization || {};
  const geo = raw?.geo_settings || {};

  const primary = safeHex(
    theme.primaryColor || nestedColors.primary,
    "#111827",
  );
  const secondary = safeHex(
    theme.secondaryColor || nestedColors.secondary,
    "#F5F5F4",
  );
  const accent = safeHex(theme.accentColor || nestedColors.accent, "#C2410C");
  const surface = safeHex(nestedColors.background_color, "#FFFFFF");
  const ink = safeHex(nestedColors.text_color, getContrastInk(surface));

  const borderRadius = VALID_RADII.has(theme.borderRadius)
    ? theme.borderRadius
    : "8px";
  const fontFamily = FONT_VAR_MAP[theme.fontFamily]
    ? theme.fontFamily
    : "Plus Jakarta Sans";
  const headingFont = FONT_VAR_MAP[nestedType.heading_font]
    ? nestedType.heading_font
    : fontFamily;
  const bodyFont = FONT_VAR_MAP[nestedType.body_font]
    ? nestedType.body_font
    : fontFamily;
  const defaultLanguage = VALID_LANGS.has(
    loc.defaultLanguage || loc.default_language,
  )
    ? loc.defaultLanguage || loc.default_language
    : "en";
  const heroBanners = Array.isArray(ui.heroBanners)
    ? ui.heroBanners.filter(
        (item) =>
          (typeof item === "string" && item.startsWith("http")) ||
          (item &&
            typeof item === "object" &&
            typeof item.imageUrl === "string"),
      )
    : [];
  const categoryStyle = VALID_CATEGORY_STYLES.has(layouts.category_style)
    ? layouts.category_style
    : ui.categoryDisplayStyle === "text_bar"
      ? "text_bar_interactive"
      : "kinetic_accordion_bento";
  const buttonShape = inferButtonShape(borderRadius, globalStyles.button_shape);
  const inputBorders = VALID_INPUT_BORDERS.has(globalStyles.input_borders)
    ? globalStyles.input_borders
    : "rounded";
  const motionPreset = VALID_MOTIONS.has(globalStyles.motion_preset)
    ? globalStyles.motion_preset
    : "expressive";
  const surfaceStyle = VALID_SURFACES.has(globalStyles.surface_style)
    ? globalStyles.surface_style
    : "solid";
  const carouselStyle = VALID_CAROUSELS.has(layouts.carousel_style)
    ? layouts.carousel_style
    : "cinematic_editorial";
  const heroStyle = VALID_HEROES.has(layouts.hero_style)
    ? layouts.hero_style
    : "architectural_editorial";
  const productCardStyle = VALID_CARD_STYLES.has(layouts.product_card_style)
    ? layouts.product_card_style
    : "superstore";
  const flashSaleStyle = VALID_FLASH_STYLES.has(layouts.flash_sale_style)
    ? layouts.flash_sale_style
    : "kinetic_deal_rail";
  const promoBannerStyle = VALID_PROMO_STYLES.has(layouts.promo_banner_style)
    ? layouts.promo_banner_style
    : "split_editorial_cta";
  const footerStyle = VALID_FOOTER_STYLES.has(layouts.footer_style)
    ? layouts.footer_style
    : "editorial_flagship";
  const pdpStyle = VALID_PDP_STYLES.has(layouts.pdp_style)
    ? layouts.pdp_style
    : ui.enableQuickViewModal === false
      ? "full_page"
      : "quick_view_modal";
  const cartStyle = VALID_CART_STYLES.has(layouts.cart_style)
    ? layouts.cart_style
    : "slide_drawer";
  const checkoutStyle = VALID_CHECKOUT_STYLES.has(layouts.checkout_style)
    ? layouts.checkout_style
    : "split_view";
  const orderSuccessStyle = VALID_SUCCESS_STYLES.has(
    layouts.order_success_style,
  )
    ? layouts.order_success_style
    : "paper_receipt";
  const trackingStyle = VALID_TRACKING_STYLES.has(layouts.tracking_style)
    ? layouts.tracking_style
    : "minimal_card";

  return {
    merchantId: raw?.merchant_id || "",
    storeName: raw?.store_name || "Store",
    domainUrl: raw?.domain_url || "",
    phone: raw?.phone || "",
    status: raw?.status || "active",
    launchStatus: raw?.launch_status || "approved",
    theme: {
      primary,
      secondary,
      accent,
      surface,
      ink,
      onPrimary: getContrastInk(primary),
      onAccent: getContrastInk(accent),
      fontFamily,
      headingFont,
      bodyFont,
      borderRadius,
      logoUrl: theme.logoUrl || "",
      faviconUrl: theme.faviconUrl || "",
      backgroundImageUrl: nestedColors.background_image_url || "",
    },
    ui: {
      categoryDisplayStyle:
        ui.categoryDisplayStyle === "text_bar" ? "text_bar" : "visual_grid",
      showAnnouncementBar: ui.showAnnouncementBar !== false,
      announcementText:
        ui.announcementText ||
        "Complimentary express shipping on curated orders",
      announcementCtaLabel: ui.announcementCtaLabel || "Shop Now",
      announcementCtaHref: ui.announcementCtaHref || "/shop",
      announcementEndsAt: ui.announcementEndsAt || null,
      heroBanners,
      enableQuickViewModal: ui.enableQuickViewModal !== false,
      enableWhatsappFloatingButton: ui.enableWhatsappFloatingButton !== false,
      flashSaleEndsAt: ui.flashSaleEndsAt || null,
      layouts: {
        announcementStyle: layouts.announcement_style || "cta_pill_bar",
        headerStyle: layouts.header_style || "floating_island",
        mobileNavStyle: layouts.mobile_nav_style || "floating_pill",
        carouselStyle,
        heroStyle,
        categoryStyle,
        productCardStyle,
        flashSaleStyle,
        promoBannerStyle,
        footerStyle,
        pdpStyle,
        cartStyle,
        checkoutStyle,
        orderSuccessStyle,
        trackingStyle,
      },
      landingPage: {
        heroEngine:
          landing.hero_engine === "carousel"
            ? "carousel"
            : "single_image_banner",
        showFlashSale: landing.show_flash_sale !== false,
        showCategoryPills: landing.show_category_pills !== false,
        showPromoBanners: landing.show_promo_banners !== false,
        showJustForYou: landing.show_just_for_you !== false,
      },
      globalStyles: {
        buttonShape,
        inputBorders,
        motionPreset,
        surfaceStyle,
      },
    },
    localization: {
      defaultCurrency: (
        loc.defaultCurrency ||
        loc.default_currency ||
        "PKR"
      ).toUpperCase(),
      defaultLanguage,
      enableAutoGeoCurrency: loc.enableAutoGeoCurrency !== false,
    },
    geo: {
      mode: geo.mode || "global",
      allowedCountries: Array.isArray(geo.allowed_countries)
        ? geo.allowed_countries
        : [],
      catalogueOnly: Boolean(geo.catalogue_only),
      advanceCodFee: Boolean(geo.advance_cod_fee),
    },
    policies: raw?.policies || null,
  };
}

export function buildThemeCssVars(theme, isRtl = false) {
  const headingVar = isRtl
    ? "var(--font-noto-arabic)"
    : FONT_VAR_MAP[theme.headingFont] || "var(--font-plus-jakarta)";
  const bodyVar = isRtl
    ? "var(--font-noto-arabic)"
    : FONT_VAR_MAP[theme.bodyFont] || "var(--font-plus-jakarta)";

  return {
    "--primary": theme.primary,
    "--on-primary": theme.onPrimary,
    "--secondary": theme.secondary,
    "--accent": theme.accent,
    "--on-accent": theme.onAccent,
    "--surface": theme.surface,
    "--ink": theme.ink,
    "--radius-ui": theme.borderRadius,
    "--font-heading-active": headingVar,
    "--font-body-active": bodyVar,
  };
}

export function serializeThemeCss(theme, isRtl = false) {
  const vars = buildThemeCssVars(theme, isRtl);
  const rules = Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
  return `:root { ${rules} }`;
}
