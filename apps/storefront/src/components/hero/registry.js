import { ArchitecturalEditorialHero } from "./variants/ArchitecturalEditorialHero";
import { CenteredTrifoldHero } from "./variants/CenteredTrifoldHero";
import { CampaignSpotlightHero } from "./variants/CampaignSpotlightHero";
import { BentoAtelierHero } from "./variants/BentoAtelierHero";

export const HERO_REGISTRY = Object.freeze({
  architectural_editorial: ArchitecturalEditorialHero,
  centered_trifold: CenteredTrifoldHero,
  campaign_spotlight: CampaignSpotlightHero,
  bento_atelier: BentoAtelierHero,
});