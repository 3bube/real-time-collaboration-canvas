import BoardThumbnail from "./BoardThumbnail";
import CollaboratorStack from "./CollaboratorStack";
import type { BoardSummary } from "./constants";

interface BoardCardProps {
  board: BoardSummary;
  onOpen: (boardId: string) => void;
}

export default function BoardCard({ board, onOpen }: BoardCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(board.id)}
      className="group bg-surface rounded-xl border border-surface-variant overflow-hidden hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)] transition-all duration-300 cursor-pointer flex flex-col aspect-[4/3] text-left"
    >
      <BoardThumbnail variant={board.thumbnailVariant} />
      <div className="p-4 border-t border-surface-variant bg-surface">
        <h3 className="font-headline-sm text-headline-sm text-on-surface mb-1 truncate">{board.name}</h3>
        <div className="flex justify-between items-center mt-2">
          <span className="font-mono-value text-mono-value text-outline">Last active: {board.lastActiveLabel}</span>
          <CollaboratorStack collaborators={board.collaborators} />
        </div>
      </div>
    </button>
  );
}
