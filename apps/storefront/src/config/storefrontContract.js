export const STOREFRONT_UI_CONTRACT = Object.freeze({
  version: "1.0.0",

  postMessageEvents: Object.freeze({
    READY: "STOREFRONT_PREVIEW_READY",
    UPDATE: "STOREFRONT_PREVIEW_UPDATE",
    PING: "STOREFRONT_PREVIEW_PING",
  }),

  globalStyles: Object.freeze({
    surface_style: ["solid", "glass", "transparent"],
    button_shape: ["fully_rounded", "sharp", "ghost"],
    input_borders: ["rounded", "flat", "minimal_bottom_line"],
    motion_preset: ["expressive", "subtle", "minimal"],
  }),

  layouts: Object.freeze({
    announcement_style: [
      "ticker_marquee",
      "cta_pill_bar",
      "countdown_urgency",
      "minimal_glass",
    ],
    header_style: [
      "floating_island",
      "luxury_center",
      "megastore",
      "split_editorial",
    ],
    mobile_nav_style: ["floating_pill", "elevated_notch", "topline_minimal"],
    hero_style: [
      "architectural_editorial",
      "centered_trifold",
      "campaign_spotlight",
      "bento_atelier",
    ],
    carousel_style: ["cinematic_editorial", "split_lookbook", "depth_showcase"],
    category_style: [
      "kinetic_accordion_bento", // minCategories: 3, maxVisibleSlots: 6 (+See All overflow)
      "editorial_portraits",
      "spotlight_story_strip",
      "text_bar_interactive",
    ],
    flash_sale_style: ["kinetic_deal_rail", "editorial_spotlight_drop"],
    product_card_style: ["superstore", "luxury", "bento_grid", "cyber_tech"],
    promo_banner_style: [
      "split_editorial_cta",
      "cinematic_fullbleed_cta",
      "dual_bento_promos",
    ],
    footer_style: ["editorial_flagship", "minimal_atelier"],
    pdp_style: ["quick_view_modal", "side_drawer", "full_page"],
    cart_style: [
      "slide_drawer",
      "dynamic_island",
      "header_popover",
      "glass_modal",
    ],
    checkout_style: ["split_view", "progressive_accordion", "tabbed_card"],
    order_success_style: ["paper_receipt", "bento_tracker", "glass_upsell"],
    tracking_style: ["minimal_card", "boarding_pass"],
  }),

  landingPageToggles: Object.freeze({
    hero_engine: ["single_image_banner", "carousel"], // Strict XOR
    show_flash_sale: "boolean (auto-hides if 0 discounted products)",
    show_category_pills: "boolean",
    show_promo_banners: "boolean",
    show_just_for_you: "boolean",
  }),
});
