import { SplitEditorialPromo } from "./variants/SplitEditorialPromo";
import { CinematicFullbleedPromo } from "./variants/CinematicFullbleedPromo";
import { DualBentoPromos } from "./variants/DualBentoPromos";

export const PROMO_BANNER_REGISTRY = Object.freeze({
  split_editorial_cta: SplitEditorialPromo,
  cinematic_fullbleed_cta: CinematicFullbleedPromo,
  dual_bento_promos: DualBentoPromos,
});