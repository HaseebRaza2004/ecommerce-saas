import { KineticAccordionBento } from "./variants/KineticAccordionBento";
import { EditorialPortraitsGrid } from "./variants/EditorialPortraitsGrid";
import { SpotlightStoryStrip } from "./variants/SpotlightStoryStrip";
import { InteractiveTextBar } from "./variants/InteractiveTextBar";

export const CATEGORY_REGISTRY = Object.freeze({
  kinetic_accordion_bento: KineticAccordionBento,
  editorial_portraits: EditorialPortraitsGrid,
  spotlight_story_strip: SpotlightStoryStrip,
  text_bar_interactive: InteractiveTextBar,
});