interface BoardsMobileNavProps {
  isSearchOpen: boolean;
  onToggleSearch: () => void;
  onCreate: () => void;
}

// Mobile-only floating pill nav — home (this screen, always active),
// search (reveals the inline search field also used on desktop), and the
// same create-a-board action as NewBoardTile/BoardsTopBar.
export default function BoardsMobileNav({ isSearchOpen, onToggleSearch, onCreate }: BoardsMobileNavProps) {
  return (
    <nav className="md:hidden bg-surface-container-lowest dark:bg-surface-container-low text-primary-container dark:text-primary-fixed rounded-full bottom-8 left-1/2 -translate-x-1/2 shadow-2xl fixed z-50 flex items-center gap-item-gap p-toolbar-padding w-auto max-w-[90%]">
      <button type="button" aria-label="Home" aria-current="page" className="bg-primary-container text-on-primary-container rounded-full p-3 flex items-center justify-center active:scale-90 transition-transform duration-150">
        <span aria-hidden="true" className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
          home
        </span>
      </button>
      <button
        type="button"
        aria-label="Search boards"
        aria-pressed={isSearchOpen}
        onClick={onToggleSearch}
        className={
          isSearchOpen
            ? "bg-surface-container-high dark:bg-surface-dim text-primary-container dark:text-primary-fixed p-3 rounded-full flex items-center justify-center active:scale-90 transition-transform duration-150"
            : "text-on-secondary-fixed-variant dark:text-outline-variant p-3 rounded-full hover:bg-surface-container-highest dark:hover:bg-surface-dim flex items-center justify-center active:scale-90 transition-transform duration-150"
        }
      >
        <span aria-hidden="true" className="material-symbols-outlined">
          search
        </span>
      </button>
      <button
        type="button"
        aria-label="Create a board"
        onClick={onCreate}
        className="bg-primary text-on-primary p-3 rounded-full shadow-md flex items-center justify-center ml-2 active:scale-90 transition-transform duration-150"
      >
        <span aria-hidden="true" className="material-symbols-outlined">
          add
        </span>
      </button>
    </nav>
  );
}
