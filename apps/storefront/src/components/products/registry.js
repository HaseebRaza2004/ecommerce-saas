import { SuperstoreRetailCard } from "./variants/SuperstoreRetailCard";
import { LuxuryEditorialCard } from "./variants/LuxuryEditorialCard";
import { BentoSculptedCard } from "./variants/BentoSculptedCard";
import { CyberTechCard } from "./variants/CyberTechCard";

export const PRODUCT_CARD_REGISTRY = Object.freeze({
  superstore: SuperstoreRetailCard,
  luxury: LuxuryEditorialCard,
  bento_grid: BentoSculptedCard,
  cyber_tech: CyberTechCard,
});

export const PRODUCT_GRID_CLASSES = Object.freeze({
  superstore:
    "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  luxury:
    "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4",
  bento_grid: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
  cyber_tech: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4",
});;