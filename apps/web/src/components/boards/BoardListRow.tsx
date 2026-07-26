import CollaboratorStack from "./CollaboratorStack";
import type { BoardSummary } from "./constants";

interface BoardListRowProps {
  board: BoardSummary;
  onOpen: (boardId: string) => void;
}

const VARIANT_ICON: Record<BoardSummary["thumbnailVariant"], string> = {
  flow: "share",
  moodboard: "image",
  architecture: "hub",
  wireframe: "dashboard",
};

// The list-view alternative to BoardCard — same board data, a single
// scannable row instead of a thumbnail-led card.
export default function BoardListRow({ board, onOpen }: BoardListRowProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(board.id)}
      className="group flex items-center gap-4 bg-surface rounded-xl border border-surface-variant px-4 py-3 hover:shadow-[0_8px_16px_rgba(0,0,0,0.06)] transition-all duration-300 cursor-pointer text-left w-full"
    >
      <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center shrink-0 text-primary-container">
        <span aria-hidden="true" className="material-symbols-outlined text-xl">
          {VARIANT_ICON[board.thumbnailVariant]}
        </span>
      </div>
      <h3 className="flex-1 font-headline-sm text-headline-sm text-on-surface truncate">{board.name}</h3>
      <span className="font-mono-value text-mono-value text-outline hidden sm:inline">{board.lastActiveLabel}</span>
      <CollaboratorStack collaborators={board.collaborators} />
    </button>
  );
}
