"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { PresenceColorName } from "@/lib/types";
import { PRESENCE_COLOR_HEX } from "@/lib/constants";
import { OPEN_PEEPS_SEEDS } from "@/lib/open-peeps";
import JoinLivePreview from "./JoinLivePreview";
import PresenceColorPicker from "./PresenceColorPicker";
import OpenPeepsAvatarPicker from "./OpenPeepsAvatarPicker";

interface JoinRoomViewProps {
  roomId: string;
}

const DEFAULT_DISPLAY_NAME = "Guest";
const DEFAULT_PRESENCE_COLOR: PresenceColorName = "violet";
const DEFAULT_AVATAR_SEED = OPEN_PEEPS_SEEDS[0];

// Guest display-name + presence-color picker shown before entering a room
// (see docs/ui-brief.md Block 3). Purely local form state today — submitting
// navigates into the room, but nothing is persisted (localStorage) or wired
// into RoomCanvas's LOCAL_USER yet. That's deferred to Phase 5 real auth
// (docs/roadmap.md), not started here.
export default function JoinRoomView({ roomId }: JoinRoomViewProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(DEFAULT_DISPLAY_NAME);
  const [selectedColor, setSelectedColor] = useState<PresenceColorName>(DEFAULT_PRESENCE_COLOR);
  const [selectedAvatarSeed, setSelectedAvatarSeed] = useState<string>(DEFAULT_AVATAR_SEED);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(`/room/${roomId}`);
  };

  return (
    <main className="flex items-center justify-center min-h-full px-6 py-10">
      <div className="flex flex-col-reverse md:flex-row w-full max-w-5xl gap-8 items-stretch">
        <form
          onSubmit={handleSubmit}
          className="flex-1 md:max-w-sm flex flex-col gap-6 bg-surface-container-lowest dark:bg-surface-container-low rounded-xl shadow-floating p-6"
        >
          <div
            className="h-1.5 w-12 rounded-full transition-colors duration-300"
            style={{ backgroundColor: PRESENCE_COLOR_HEX[selectedColor] }}
          />

          <div>
            <h1 className="font-headline-xl text-headline-xl text-on-surface">Join board</h1>
            <p className="font-body-sm text-body-sm text-outline mt-1">Pick how collaborators will see you.</p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono-label text-mono-label text-outline">Display name</span>
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder={DEFAULT_DISPLAY_NAME}
              maxLength={40}
              className="font-body-md text-body-md text-on-surface bg-surface-container border border-outline-variant rounded-lg px-3 py-2 outline-none focus:border-primary transition-colors"
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="font-mono-label text-mono-label text-outline">Avatar</span>
            <OpenPeepsAvatarPicker selectedSeed={selectedAvatarSeed} color={selectedColor} onSelectSeed={setSelectedAvatarSeed} />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-mono-label text-mono-label text-outline">Presence color</span>
            <PresenceColorPicker selectedColor={selectedColor} onSelectColor={setSelectedColor} />
          </div>

          <button
            type="submit"
            className="bg-primary-container text-on-primary-container font-headline-sm text-headline-sm px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
          >
            Enter board
          </button>

          <p className="font-body-sm text-body-sm text-outline text-center">Anyone with the link can join</p>
        </form>

        <div className="flex-1 md:flex-[1.6]">
          <JoinLivePreview displayName={displayName} color={selectedColor} avatarSeed={selectedAvatarSeed} />
        </div>
      </div>
    </main>
  );
}
