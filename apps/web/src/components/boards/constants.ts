import type { PresenceColorName } from "@/lib/types";

export type BoardThumbnailVariant = "flow" | "moodboard" | "architecture" | "wireframe";

export interface BoardCollaborator {
  id: string;
  name: string;
  initials: string;
  color: PresenceColorName;
}

export interface BoardSummary {
  id: string;
  name: string;
  // Fixed display strings, not raw timestamps — see boards/page.tsx's own
  // doc comment for why: there's no real GET /api/rooms yet (docs/roadmap.md
  // Phase 5), and computing "time ago" from Date.now() at render time is
  // exactly the class of bug useMockUserPresence.ts already hit once this
  // session (server/client render at different instants -> hydration
  // mismatch). Real timestamps from a real API can compute this safely
  // client-side, the same way useMockUserPresence now handles Math.random().
  lastActiveLabel: string;
  thumbnailVariant: BoardThumbnailVariant;
  collaborators: BoardCollaborator[];
}

// Placeholder boards standing in for GET /api/rooms (docs/roadmap.md Phase
// 5, not built yet) — same "local mock data until the real backend exists"
// pattern as RoomCanvas's MOCK_COLLABORATORS. ids are real room ids so
// clicking a card navigates to an actual (empty) room.
export const MOCK_BOARDS: BoardSummary[] = [
  {
    id: "demo-marketing-flow",
    name: "Q3 Marketing Campaign Flow",
    lastActiveLabel: "2h ago",
    thumbnailVariant: "flow",
    collaborators: [
      { id: "u1", name: "Alice Chen", initials: "A", color: "violet" },
      { id: "u2", name: "Marcus Diaz", initials: "M", color: "sky" },
      { id: "u3", name: "Priya Nair", initials: "P", color: "coral" },
      { id: "u4", name: "Sam Ortiz", initials: "S", color: "lime" },
    ],
  },
  {
    id: "demo-landing-assets",
    name: "Landing Page Assets",
    lastActiveLabel: "5h ago",
    thumbnailVariant: "moodboard",
    collaborators: [{ id: "u5", name: "Jordan Lee", initials: "J", color: "amber" }],
  },
  {
    id: "demo-system-architecture",
    name: "System Architecture Setup",
    lastActiveLabel: "1d ago",
    thumbnailVariant: "architecture",
    collaborators: [
      { id: "u6", name: "Devon Park", initials: "D", color: "teal" },
      { id: "u7", name: "Riley Fox", initials: "R", color: "grape" },
    ],
  },
  {
    id: "demo-wireframe-ideas",
    name: "Wireframe Ideas",
    lastActiveLabel: "2d ago",
    thumbnailVariant: "wireframe",
    collaborators: [{ id: "u8", name: "Nina Osei", initials: "N", color: "rose" }],
  },
  {
    id: "demo-onboarding-flow",
    name: "Onboarding Flow v2",
    lastActiveLabel: "3d ago",
    thumbnailVariant: "flow",
    collaborators: [
      { id: "u1", name: "Alice Chen", initials: "A", color: "violet" },
      { id: "u6", name: "Devon Park", initials: "D", color: "teal" },
    ],
  },
  {
    id: "demo-brand-moodboard",
    name: "Brand Refresh Moodboard",
    lastActiveLabel: "4d ago",
    thumbnailVariant: "moodboard",
    collaborators: [{ id: "u3", name: "Priya Nair", initials: "P", color: "coral" }],
  },
  {
    id: "demo-api-architecture",
    name: "API Gateway Architecture",
    lastActiveLabel: "1w ago",
    thumbnailVariant: "architecture",
    collaborators: [
      { id: "u2", name: "Marcus Diaz", initials: "M", color: "sky" },
      { id: "u7", name: "Riley Fox", initials: "R", color: "grape" },
      { id: "u8", name: "Nina Osei", initials: "N", color: "rose" },
    ],
  },
  {
    id: "demo-mobile-wireframes",
    name: "Mobile App Wireframes",
    lastActiveLabel: "2w ago",
    thumbnailVariant: "wireframe",
    collaborators: [{ id: "u5", name: "Jordan Lee", initials: "J", color: "amber" }],
  },
];

interface SideNavItem {
  id: string;
  label: string;
  icon: string;
}

// The dashboard's own sidebar sections — distinct from the room's
// LayersPanel (Layers/Assets tabs scoped to one board's canvas). "Layers"
// here means "all my boards" (the default/active view), matching the
// Stitch mockup's copy.
export const SIDE_NAV_ITEMS: SideNavItem[] = [
  { id: "layers", label: "Layers", icon: "layers" },
  { id: "assets", label: "Assets", icon: "category" },
  { id: "recent", label: "Recent", icon: "schedule" },
  { id: "drafts", label: "Drafts", icon: "draft" },
  { id: "team", label: "Team Workspace", icon: "group_work" },
];
 