import { SIDE_NAV_ITEMS } from "./constants";

interface BoardsSideNavProps {
  activeItemId: string;
  onSelectItem: (itemId: string) => void;
  ownerAvatarUrl: string;
}

// Desktop-only fixed sidebar for the boards dashboard — see
// docs/ui-brief.md Block 6. Distinct from the room's LayersPanel (that one
// lists one board's own layers/assets; this one lists dashboard sections).
export default function BoardsSideNav({ activeItemId, onSelectItem, ownerAvatarUrl }: BoardsSideNavProps) {
  return (
    <aside className="hidden md:flex flex-col bg-surface-container-lowest dark:bg-surface-container-low text-primary-container dark:text-primary-fixed rounded-xl m-panel-gap w-64 h-[calc(100vh-24px)] shadow-floating dark:shadow-none fixed left-0 top-0 z-40">
      <div className="p-6 pb-2 border-b border-surface-variant flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- temporary placeholder avatar, see RoomCanvas's LOCAL_USER doc comment */}
        <img alt="" className="w-10 h-10 rounded-full object-cover" src={ownerAvatarUrl} />
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">Project Workspace</h2>
          <p className="font-mono-label text-mono-label text-on-surface-variant">Collaborative Space</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 mt-4">
        {SIDE_NAV_ITEMS.map((item) => {
          const isActive = item.id === activeItemId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item.id)}
              className={
                isActive
                  ? "w-full flex items-center gap-3 p-3 rounded-lg bg-surface-container-high dark:bg-surface-dim text-primary-container dark:text-primary-fixed font-semibold border-l-4 border-primary-container"
                  : "w-full flex items-center gap-3 p-3 pl-[15px] rounded-lg text-on-secondary-fixed-variant dark:text-outline-variant hover:bg-surface-container-high dark:hover:bg-surface-dim transition-colors border-l-4 border-transparent"
              }
            >
              <span aria-hidden="true" className="material-symbols-outlined" style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}>
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <button
          type="button"
          title="Coming soon"
          disabled
          className="w-full bg-primary-container text-on-primary-container font-headline-sm text-headline-sm py-2 px-4 rounded-lg opacity-50 cursor-not-allowed flex items-center justify-center gap-2"
        >
          <span aria-hidden="true" className="material-symbols-outlined">
            share
          </span>
          Share
        </button>
      </div>
    </aside>
  );
}
