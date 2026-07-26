import type { StickyNoteColor } from "../canvas/StickyNote";

export type AccessRole = "owner" | "can edit" | "can view";

export const MOCK_COLLABORATORS = [
  {
    id: "user-1",
    name: "Jordan Diaz",
    avatarUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuASbm3cjtMxVHkvQOa7eqBvL1GiwLhbYgN7YIGlPGll_e_UddV1N_n3BnAA7SGqqMsUVsj4rOaGKojBgq-F93qbqXg7ujJI5VWUNERVFKOSLnI-BH8yzQXv2Ht4LiwWVFS38Vb5mTVFm_6iAz2dw84DH5_lFjuGtKGThLwsWjnx47vJnCjQGzOgojAUtc9hV2rU70HNSq2NpueGQ8bFk2HUoTWYmshTzq2Q2RovcYdzqQ0GdlbTrcDJNLUSImwNVoKqNM4stZhEPeOD",
    alt: "Coral user avatar",
  },
  { id: "user-2", name: "Maria Jones", initials: "MJ", color: "teal" as const },
  { id: "user-3", name: "Alex Kim", initials: "AK", color: "sky" as const },
];

export const DEFAULT_BOARD_NAME = "Project Title";

export const LAYERS_PANEL_PROJECT_NAME = "Project Workspace";
export const LAYERS_PANEL_PROJECT_SUBTITLE = "Collaborative Space";

export const CANVAS_READY_MIN_DELAY_MS = 500;

export const STRESS_TEST_QUERY_PARAM = "stress";
export const STRESS_TEST_QUERY_VALUE = "1";

// --- LayersPanel ---
export const ASSET_TYPE_ICON: Record<"image" | "audio", string> = {
  image: "image",
  audio: "mic",
};

export const NO_ASSETS_MESSAGE = "No images or audio on canvas yet";

// --- PresenceCursor ---
export const CURSOR_SPRING_CONFIG = { damping: 45, stiffness: 400, mass: 1, restDelta: 0.001 };

// --- PropertyPanel ---
export const POSITION_FIELDS = ["X", "Y", "W", "H"] as const;

export const FONT_FAMILIES = [
  { label: "Hanken Grotesk", value: "Hanken Grotesk" },
  { label: "Space Mono", value: "Space Mono" },
  { label: "JetBrains Mono", value: "JetBrains Mono" },
  { label: "Georgia", value: "Georgia" },
  { label: "Times New Roman", value: "Times New Roman" },
  { label: "Courier New", value: "Courier New" },
  { label: "Arial", value: "Arial" },
  { label: "Verdana", value: "Verdana" },
] as const;

export const POSITION_SIZE_LABEL = "Position & Size";
export const COLOR_LABEL = "Color";
export const TYPOGRAPHY_LABEL = "Typography";
export const TEXT_COLOR_LABEL = "Text Color";
export const FILL_COLOR_LABEL = "Fill Color";
export const STROKE_COLOR_LABEL = "Stroke Color";
export const FONT_EDITING_NOTICE = "Font editing available for text objects";
export const ALIGNMENT_LABEL = "Alignment";
export const TEXT_ALIGN_OPTIONS = ["left", "center", "right"] as const;
export const STICKY_DEFAULT_FONT = "Hanken Grotesk";

// --- ShareDialog ---
export const DEFAULT_ROLE: AccessRole = "can edit";
export const ACCESS_ROLES: AccessRole[] = ["owner", "can edit", "can view"];
export const COPY_FEEDBACK_MS = 2000;

export const SHARE_DIALOG_TITLE_PREFIX = "Share";
export const COPIED_LABEL = "Copied";
export const COPY_LINK_LABEL = "Copy link";
export const CLOSE_ARIA_LABEL = "Close";
export const WHO_HAS_ACCESS_LABEL = "Who has access";
export const REMOVE_LABEL = "Remove";
export const YOU_LABEL = "You";
export const YOU_SUFFIX = "(you)";
export const OWNER_LABEL = "owner";
export const GUEST_FALLBACK_NAME = "Guest";

