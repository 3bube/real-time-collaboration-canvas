import Avatar from "../room/Avatar";
import type { BoardCollaborator } from "./constants";

interface CollaboratorStackProps {
  collaborators: BoardCollaborator[];
  maxVisible?: number;
  sizeClassName?: string;
}

const DEFAULT_MAX_VISIBLE = 2;

// Overlapping avatar stack with a "+N" overflow chip — shared by the grid
// card and the list row so the two views can't visually drift apart.
export default function CollaboratorStack({ collaborators, maxVisible = DEFAULT_MAX_VISIBLE, sizeClassName = "w-6 h-6" }: CollaboratorStackProps) {
  const visible = collaborators.slice(0, maxVisible);
  const overflowCount = collaborators.length - visible.length;

  return (
    <div className="flex -space-x-2">
      {visible.map((collaborator) => (
        <Avatar key={collaborator.id} initials={collaborator.initials} color={collaborator.color} title={collaborator.name} sizeClassName={sizeClassName} />
      ))}
      {overflowCount > 0 && (
        <div
          className={`${sizeClassName} rounded-full border-2 border-surface bg-surface-container-high flex items-center justify-center font-mono-label text-[10px] text-on-surface-variant`}
        >
          +{overflowCount}
        </div>
      )}
    </div>
  );
}
