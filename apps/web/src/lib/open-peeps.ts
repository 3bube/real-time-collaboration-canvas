import { PRESENCE_COLOR_HEX } from "@/lib/constants";
import type { PresenceColorName } from "@/lib/types";

// Fixed, deterministic set — never regenerated/randomized at render time.
// See useMockUserPresence.ts's hydration-mismatch history for why nothing
// that affects the server-rendered HTML can depend on Math.random().
export const OPEN_PEEPS_SEEDS = ["Nova", "Rex", "Sasha", "Milo", "Wren", "Theo", "Iris", "Kai"] as const;

export type OpenPeepsSeed = (typeof OPEN_PEEPS_SEEDS)[number];

// DiceBear's hosted renderer of the CC0 Open Peeps illustration set
// (openpeeps.com) — a seed deterministically picks one character variant.
// backgroundColor ties the illustration to the guest's chosen presence color,
// reusing the same canonical hex map Avatar/PresenceCursor already key off,
// so the avatar and color pickers read as one identity, not two.
export function getOpenPeepsAvatarUrl(seed: string, color: PresenceColorName): string {
  const backgroundHex = PRESENCE_COLOR_HEX[color].replace("#", "");
  return `https://api.dicebear.com/9.x/open-peeps/svg?seed=${encodeURIComponent(seed)}&backgroundColor=${backgroundHex}&backgroundType=solid`;
}
