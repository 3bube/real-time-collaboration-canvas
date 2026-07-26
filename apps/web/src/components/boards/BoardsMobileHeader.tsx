interface BoardsMobileHeaderProps {
  currentUserAvatarUrl: string;
}

// Mobile-only fixed top bar — wordmark + a couple of inert icon buttons,
// matching MarketingNav's own "Coming soon" treatment for actions with no
// backend yet. Hidden on desktop in favor of BoardsTopBar's search bar.
export default function BoardsMobileHeader({ currentUserAvatarUrl }: BoardsMobileHeaderProps) {
  return (
    <header className="md:hidden bg-surface dark:bg-on-background flex justify-between items-center px-canvas-margin py-toolbar-padding w-full z-50 fixed top-0 left-0">
      <span className="font-wordmark text-wordmark text-on-surface dark:text-on-primary-fixed-variant">Project Title</span>
      <div className="flex items-center gap-item-gap">
        <button
          type="button"
          title="Coming soon"
          disabled
          className="p-2 text-on-surface-variant dark:text-outline-variant rounded-full opacity-50 cursor-not-allowed"
        >
          <span aria-hidden="true" className="material-symbols-outlined">
            group
          </span>
        </button>
        <button type="button" title="Coming soon" disabled className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant dark:border-outline ml-1 opacity-60 cursor-not-allowed">
          {/* eslint-disable-next-line @next/next/no-img-element -- temporary placeholder avatar, see RoomCanvas's LOCAL_USER doc comment */}
          <img alt="Your avatar" className="w-full h-full object-cover" src={currentUserAvatarUrl} />
        </button>
      </div>
    </header>
  );
}
