import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "../ui/context-menu";
import BoardThumbnail from "./BoardThumbnail";
import CollaboratorStack from "./CollaboratorStack";
import type { BoardSummary } from "./constants";

interface BoardCardProps {
  board: BoardSummary;
  onOpen: (boardId: string) => void;
  onCopyLink: (boardId: string) => void;
  onRename: (boardId: string) => void;
  onDuplicate: (boardId: string) => void;
  onDelete: (boardId: string) => void;
}

export default function BoardCard({ board, onOpen, onCopyLink, onRename, onDuplicate, onDelete }: BoardCardProps) {
  return (
    <ContextMenu>
      {/* display:contents keeps this wrapper out of the grid's own box
          model — the button below stays the actual grid item. */}
      <ContextMenuTrigger className="contents">
        <button
          type="button"
          onClick={() => onOpen(board.id)}
          className="group bg-surface rounded-xl border border-surface-variant overflow-hidden hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)] transition-all duration-300 cursor-pointer flex flex-col aspect-4/3 text-left"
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
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={() => onOpen(board.id)}>
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
            open_in_new
          </span>
          Open board
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onCopyLink(board.id)}>
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
            link
          </span>
          Copy link
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={() => onRename(board.id)}>
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
            edit
          </span>
          Rename
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onDuplicate(board.id)}>
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
            content_copy
          </span>
          Duplicate
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive" onClick={() => onDelete(board.id)}>
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
            delete
          </span>
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
