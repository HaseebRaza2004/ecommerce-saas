import { TickerMarqueeBar } from "./announcements/TickerMarqueeBar";
import { CtaPillBar } from "./announcements/CtaPillBar";
import { CountdownUrgencyBar } from "./announcements/CountdownUrgencyBar";
import { MinimalGlassBar } from "./announcements/MinimalGlassBar";

import { LuxuryCenterHeader } from "./headers/LuxuryCenterHeader";
import { MegastoreHeader } from "./headers/MegastoreHeader";
import { FloatingIslandHeader } from "./headers/FloatingIslandHeader";
import { SplitEditorialHeader } from "./headers/SplitEditorialHeader";

import { FloatingPillDock } from "./mobile/FloatingPillDock";
import { ElevatedNotchDock } from "./mobile/ElevatedNotchDock";
import { ToplineMinimalDock } from "./mobile/ToplineMinimalDock";

export const ANNOUNCEMENT_REGISTRY = Object.freeze({
  ticker_marquee: TickerMarqueeBar,
  cta_pill_bar: CtaPillBar,
  countdown_urgency: CountdownUrgencyBar,
  minimal_glass: MinimalGlassBar,
});

export const HEADER_REGISTRY = Object.freeze({
  luxury_center: LuxuryCenterHeader,
  megastore: MegastoreHeader,
  floating_island: FloatingIslandHeader,
  split_editorial: SplitEditorialHeader,
});

export const MOBILE_NAV_REGISTRY = Object.freeze({
  floating_pill: FloatingPillDock,
  elevated_notch: ElevatedNotchDock,
  topline_minimal: ToplineMinimalDock,
});