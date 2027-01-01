import { SplitViewCheckout } from "./variants/SplitViewCheckout";
import { ProgressiveAccordionCheckout } from "./variants/ProgressiveAccordionCheckout";
import { TabbedCardCheckout } from "./variants/TabbedCardCheckout";

import { PaperReceiptSuccess } from "../order-success/variants/PaperReceiptSuccess";
import { BentoTrackerSuccess } from "../order-success/variants/BentoTrackerSuccess";
import { GlassUpsellSuccess } from "../order-success/variants/GlassUpsellSuccess";

export const CHECKOUT_REGISTRY = Object.freeze({
  split_view: SplitViewCheckout,
  progressive_accordion: ProgressiveAccordionCheckout,
  tabbed_card: TabbedCardCheckout,
});

export const ORDER_SUCCESS_REGISTRY = Object.freeze({
  paper_receipt: PaperReceiptSuccess,
  bento_tracker: BentoTrackerSuccess,
  glass_upsell: GlassUpsellSuccess,
});