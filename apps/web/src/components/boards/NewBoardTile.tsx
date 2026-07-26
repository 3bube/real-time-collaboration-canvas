interface NewBoardTileProps {
  onCreate: () => void;
}

// First tile in the grid — see docs/ui-brief.md Block 6. Same
// create-a-board action as the landing hero and marketing nav
// (crypto.randomUUID() + navigate), just styled to fit the grid.
export default function NewBoardTile({ onCreate }: NewBoardTileProps) {
  return (
    <button
      type="button"
      onClick={onCreate}
      className="group relative aspect-[4/3] bg-surface-container-low border border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary-container hover:bg-surface-container transition-all duration-300"
    >
      <div className="w-12 h-12 rounded-full bg-primary-container/10 text-primary-container flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
        <span aria-hidden="true" className="material-symbols-outlined text-2xl">
          add
        </span>
      </div>
      <span className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary-container transition-colors">New Board</span>
    </button>
  );
}
