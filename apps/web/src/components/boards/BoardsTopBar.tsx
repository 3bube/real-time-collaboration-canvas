interface BoardsTopBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  currentUserAvatarUrl: string;
}

// Desktop-only sticky header — search plus a couple of inert icon buttons
// (no notifications/team-directory backend yet, same "Coming soon" treatment
// as MarketingNav's disabled Sign in button). Hidden on mobile in favor of
// BoardsMobileHeader.
export default function BoardsTopBar({ searchValue, onSearchChange, currentUserAvatarUrl }: BoardsTopBarProps) {
  return (
    <header className="hidden md:flex justify-between items-center px-canvas-margin py-4 w-full z-30 bg-surface dark:bg-on-background sticky top-0">
      <div className="relative w-96">
        <span aria-hidden="true" className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">
          search
        </span>
        <input
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search boards..."
          type="text"
          className="w-full bg-surface-container-low border border-surface-variant rounded-full py-2 pl-10 pr-4 text-body-md font-body-md outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
        />
      </div>

      <div className="flex items-center gap-4 text-on-surface-variant dark:text-outline-variant">
        <button
          type="button"
          title="Coming soon"
          disabled
          className="p-2 rounded-full opacity-50 cursor-not-allowed"
        >
          <span aria-hidden="true" className="material-symbols-outlined">
            account_circle
          </span>
        </button>
        <button
          type="button"
          title="Coming soon"
          disabled
          className="p-2 rounded-full opacity-50 cursor-not-allowed"
        >
          <span aria-hidden="true" className="material-symbols-outlined">
            group
          </span>
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element -- temporary placeholder avatar, see RoomCanvas's LOCAL_USER doc comment */}
        <img alt="Your avatar" className="w-8 h-8 rounded-full object-cover ml-2 border border-surface-variant" src={currentUserAvatarUrl} />
      </div>
    </header>
  );
}
