import { CinematicEditorialCarousel } from "./variants/CinematicEditorialCarousel";
import { SplitLookbookCarousel } from "./variants/SplitLookbookCarousel";
import { DepthShowcaseCarousel } from "./variants/DepthShowcaseCarousel";

export const CAROUSEL_REGISTRY = Object.freeze({
  cinematic_editorial: CinematicEditorialCarousel,
  split_lookbook: SplitLookbookCarousel,
  depth_showcase: DepthShowcaseCarousel,
});