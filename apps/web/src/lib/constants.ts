// Cross-cutting design tokens shared by 2+ otherwise-unrelated components.
// Per-component-only values stay local to that component (or its own sibling
// constants.ts); this file is only for values that would otherwise drift out
// of sync across files.

import type { PresenceColorName } from "./types";

export const ACCENT_COLOR = "#6E56CF";
export const MUTED_TEXT_COLOR = "#797584";
export const CARD_SURFACE_COLOR = "#ffffff";

// The signed-in user's own placeholder avatar — reused everywhere "you" show
// up (room top bar, layers panel header, share dialog, boards dashboard) so
// they all stay in sync. Placeholder until Phase 5 real auth exists.
export const LOCAL_USER_AVATAR_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCC5x7ObK7NkiWwHGBWlvzWVUC6ozkdHmFnjIe4WdxRZ8Jx0kKLvZPGIHfcv3ZTSrYWCH81z74x6-WLsrs62WAIoIe5Q5OphP09QMVisvMi1b2HXvoeDzUbfA3_IZgBpC57C7YqDDvFEmXwDSnhjZBuVvad5k41v5oaEXSbwCyfqOzvVAl6_ziPiHJ8L_HudRodBnZ53aV7BpAcGZljPyUtAvjdWBW99wH0AYKdpSWzE_ZhRfkILUEL7wZDNJdYNRJSDP2dfSToX7Ii";

// Canonical hex for the presence palette (docs/ui-brief.md's "PRESENCE
// PALETTE" line) — the one place these 8 values live. Avatar.tsx and
// PresenceCursor.tsx render color via the matching `bg-${color}`/
// `cursor-${color}` Tailwind classes in globals.css (which must stay in sync
// with these hex values by hand, same as every other Tailwind-class-driven
// color in this app); this map is for callers that need the raw hex (e.g.
// CanvasStage's remote-selection outline, which colors a Konva stroke, not a
// DOM element a Tailwind class could reach).
export const PRESENCE_COLOR_HEX: Record<PresenceColorName, string> = {
  coral: "#FF6B6B",
  amber: "#FFB020",
  teal: "#17B6A7",
  violet: "#7C5CFC",
  rose: "#F04F88",
  lime: "#7BC62D",
  sky: "#3B9EFF",
  grape: "#9B5DE5",
};

// Every selectable object (text/shape/image/audio/sticky) renders the same
// Transformer look when selected; spread this into each one so the style
// can't drift between object types.
export const SELECTION_TRANSFORMER_STYLE = {
  rotateEnabled: true,
  anchorSize: 8,
  anchorStroke: ACCENT_COLOR,
  anchorFill: CARD_SURFACE_COLOR,
  borderStroke: ACCENT_COLOR,
  borderDash: [4, 4] as [number, number],
};

// A collaborator-colored outline shown while someone else is interacting
// with an object — Figma's "someone else has this selected" indicator, not
// this browser's own selection (that's SELECTION_TRANSFORMER_STYLE above,
// which is why this one is solid, not dashed — the two are meant to read as
// visually distinct at a glance). No anchors/rotate handle: this Transformer
// is a passive indicator, not an interactive control. Spread this and add
// `borderStroke: <collaborator's color>` — the color varies per
// collaborator, so it can't be baked into this shared object.
export const REMOTE_SELECTION_TRANSFORMER_STYLE = {
  rotateEnabled: false,
  resizeEnabled: false,
  enabledAnchors: [] as string[],
  borderStrokeWidth: 2,
  listening: false,
};
