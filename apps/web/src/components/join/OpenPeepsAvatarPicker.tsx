"use client";

import type { PresenceColorName } from "@/lib/types";
import { getOpenPeepsAvatarUrl, OPEN_PEEPS_SEEDS } from "@/lib/open-peeps";

interface OpenPeepsAvatarPickerProps {
  selectedSeed: string;
  color: PresenceColorName;
  onSelectSeed: (seed: string) => void;
}

// Horizontally-scrolling shelf of illustrated avatar options (Open Peeps via
// DiceBear — see lib/open-peeps.ts). Single-select, same radiogroup pattern
// as PresenceColorPicker so the two controls behave identically. Each
// option's background is tinted with the currently chosen presence color,
// so recoloring updates every avatar preview too — picking a face and
// picking a color read as one decision, not two.
export default function OpenPeepsAvatarPicker({ selectedSeed, color, onSelectSeed }: OpenPeepsAvatarPickerProps) {
  return (
    <div role="radiogroup" aria-label="Avatar" className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
      {OPEN_PEEPS_SEEDS.map((seed) => {
        const isSelected = seed === selectedSeed;
        return (
          <button
            key={seed}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`Avatar ${seed}`}
            onClick={() => onSelectSeed(seed)}
            className={`shrink-0 w-14 h-14 rounded-full overflow-hidden transition-transform cursor-pointer hover:scale-105 ${
              isSelected ? "outline outline-2 outline-offset-2 outline-on-surface" : "outline outline-1 outline-outline-variant"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- external illustrated avatars (DiceBear/Open Peeps), not a local optimizable asset */}
            <img src={getOpenPeepsAvatarUrl(seed, color)} alt="" className="w-full h-full object-cover" />
          </button>
        );
      })}
    </div>
  );
}
