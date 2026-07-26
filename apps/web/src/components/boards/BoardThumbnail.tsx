import type { BoardThumbnailVariant } from "./constants";

interface BoardThumbnailProps {
  variant: BoardThumbnailVariant;
}

// A "shape being drawn"/cursor scene — the richest treatment, echoing the
// landing hero's live board preview (see marketing/LiveBoardPreview.tsx).
function FlowThumbnail() {
  return (
    <>
      <div className="absolute top-4 left-4 w-20 h-14 -rotate-2 border border-outline-variant/50 bg-[#FFDDBA] shadow-sm flex items-center justify-center">
        <span className="font-mono-value text-[9px] text-tertiary">User Flow</span>
      </div>
      <div className="absolute top-11 left-16 w-16 h-16 rotate-3 border border-outline-variant/50 bg-[#CBBEFF] shadow-sm" />
      <div className="absolute bottom-5 right-5 w-14 h-14 rounded-full border border-outline-variant/50 bg-[#E6DEFF] shadow-sm" />
      <div className="absolute top-6 right-8 flex flex-col items-center">
        <span aria-hidden="true" className="material-symbols-outlined text-primary-container text-lg leading-none -rotate-45" style={{ fontVariationSettings: "'FILL' 1" }}>
          near_me
        </span>
        <span className="bg-primary-container text-on-primary-container text-[8px] font-mono-label px-1.5 py-0.5 rounded-sm mt-1 shadow-sm">Alice</span>
      </div>
    </>
  );
}

// An empty moodboard — a dashed placeholder waiting for an image.
function MoodboardThumbnail() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-28 h-20 border-2 border-dashed border-outline-variant flex items-center justify-center">
        <span aria-hidden="true" className="material-symbols-outlined text-outline-variant text-3xl">
          image
        </span>
      </div>
    </div>
  );
}

// Boxes-and-a-connector — a system diagram mid-sketch, over the same dotted
// canvas texture the real room/landing preview use (.grid-bg-dotted).
function ArchitectureThumbnail() {
  return (
    <>
      <div className="absolute inset-0 grid-bg-dotted opacity-60" />
      <div className="absolute top-5 left-5 w-11 h-11 rounded-lg bg-secondary-container shadow-sm border border-outline-variant/50" />
      <div className="absolute top-5 left-20 w-11 h-11 rounded-lg bg-secondary-container shadow-sm border border-outline-variant/50" />
      <div className="absolute top-9 left-16 w-8 h-0.5 bg-outline-variant" />
    </>
  );
}

// A little app-shell mockup — a sidebar block beside stacked content lines.
function WireframeThumbnail() {
  return (
    <div className="absolute inset-3 border border-outline-variant bg-surface-bright shadow-sm flex flex-col">
      <div className="h-3 border-b border-outline-variant bg-surface-container-low" />
      <div className="flex-1 p-1.5 flex gap-1.5">
        <div className="w-1/4 h-full bg-surface-container-high rounded-sm" />
        <div className="w-3/4 h-full bg-surface-container rounded-sm flex flex-col gap-1 p-1">
          <div className="h-1.5 w-full bg-surface-variant rounded-sm" />
          <div className="h-1.5 w-2/3 bg-surface-variant rounded-sm" />
        </div>
      </div>
    </div>
  );
}

const THUMBNAIL_BY_VARIANT: Record<BoardThumbnailVariant, React.ComponentType> = {
  flow: FlowThumbnail,
  moodboard: MoodboardThumbnail,
  architecture: ArchitectureThumbnail,
  wireframe: WireframeThumbnail,
};

// A card's abstract canvas-fragment preview — see docs/ui-brief.md Block 6's
// "a live-looking canvas-fragment thumbnail". Purely decorative; no board
// content actually exists behind these yet (see constants.ts's MOCK_BOARDS).
export default function BoardThumbnail({ variant }: BoardThumbnailProps) {
  const Variant = THUMBNAIL_BY_VARIANT[variant];
  return (
    <div className="flex-1 bg-surface-container-lowest relative overflow-hidden">
      <Variant />
    </div>
  );
}
