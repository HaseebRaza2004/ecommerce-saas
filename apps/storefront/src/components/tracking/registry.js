import { MinimalCardTracker } from "./variants/MinimalCardTracker";
import { BoardingPassTracker } from "./variants/BoardingPassTracker";

export const TRACKING_REGISTRY = Object.freeze({
  minimal_card: MinimalCardTracker,
  boarding_pass: BoardingPassTracker,
});