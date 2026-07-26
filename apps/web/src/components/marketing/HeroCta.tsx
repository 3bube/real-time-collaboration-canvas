"use client";

import { useRouter } from "next/navigation";
import { getRoomIdFromInviteLink } from "@/lib/get-room-id-from-invite-link";

// Left column of the landing hero (docs/ui-brief.md Block 2): the headline,
// one supporting line, and the two ways in — create a fresh board, or join
// one via a pasted invite link/id. Guest-first, no signup wall.
export default function HeroCta() {
  const router = useRouter();

  const createBoard = () => {
    router.push(`/room/${crypto.randomUUID()}/join`);
  };

  const joinBoard = () => {
    const inviteValue = window.prompt("Paste an invite link or room code");
    if (!inviteValue) return;

    const roomId = getRoomIdFromInviteLink(inviteValue);
    if (!roomId) return;
    router.push(`/room/${roomId}/join`);
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-start z-20">
      <h1 className="font-headline-xl text-headline-xl text-on-surface mb-6 max-w-lg leading-tight">
        A shared canvas that keeps up with your team.
      </h1>
      <p className="font-body-md text-[18px] leading-[28px] text-on-surface-variant mb-10 max-w-md">
        Live multiplayer brainstorming and design, built for precision. No noise, just flow.
      </p>
      <div className="w-full max-w-sm flex flex-col gap-4">
        <button
          onClick={createBoard}
          className="w-full bg-[#6E56CF] text-on-primary font-headline-sm text-[16px] h-[48px] rounded-md shadow-[0_4px_14px_0_rgba(110,86,207,0.39)] hover:shadow-[0_6px_20px_rgba(110,86,207,0.23)] hover:bg-[#5a46a8] transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
        >
          Create a board
          <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
            arrow_forward
          </span>
        </button>
        <button
          onClick={joinBoard}
          className="w-full bg-secondary-container text-on-secondary-container font-headline-sm text-[16px] h-12 rounded-md hover:opacity-90 transition-opacity duration-200 active:scale-95 flex items-center justify-center gap-2"
        >
          Join a room
        </button>
      </div>
    </div>
  );
}
