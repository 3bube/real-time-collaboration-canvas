export type BoardsViewMode = "grid" | "list";

interface ViewToggleProps {
  mode: BoardsViewMode;
  onChangeMode: (mode: BoardsViewMode) => void;
}

const VIEW_OPTIONS: { mode: BoardsViewMode; icon: string; label: string }[] = [
  { mode: "grid", icon: "grid_view", label: "Grid view" },
  { mode: "list", icon: "view_list", label: "List view" },
];

export default function ViewToggle({ mode, onChangeMode }: ViewToggleProps) {
  return (
    <div role="radiogroup" aria-label="Board layout" className="flex items-center gap-2 bg-surface-container-low rounded-lg p-1 border border-surface-variant">
      {VIEW_OPTIONS.map((option) => {
        const isActive = option.mode === mode;
        return (
          <button
            key={option.mode}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={option.label}
            onClick={() => onChangeMode(option.mode)}
            className={
              isActive
                ? "p-1 rounded bg-surface shadow-sm text-primary-container"
                : "p-1 rounded text-on-surface-variant hover:text-primary-container transition-colors"
            }
          >
            <span aria-hidden="true" className="material-symbols-outlined">
              {option.icon}
            </span>
          </button>
        );
      })}
    </div>
  );
}
