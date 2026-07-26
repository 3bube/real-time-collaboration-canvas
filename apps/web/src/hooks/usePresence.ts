'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Point } from '@real-time-collab-canvas/canvas-engine';
import type { YjsRoomSession } from '@/lib/yjs-provider';
import { PRESENCE_COLOR_HEX } from '@/lib/constants';
import type { PresenceColorName } from '@/lib/types';

export interface UserPresence {
  id: string;
  name: string;
  cursorX: number;
  cursorY: number;
  color: string;
  colorName: PresenceColorName;
}

export interface CurrentUserPresence {
  id: string;
  username: string;
  color: PresenceColorName;
}

interface AwarenessCursorState {
  userId: string;
  username: string;
  color: PresenceColorName;
  cursorX: number;
  cursorY: number;
}

// Real cursor broadcast/receive via Hocuspocus's Awareness protocol (Phase 3)
// -- replaces useMockUserPresence's randomly-drifting fake cursors. Every
// connected client's Awareness state is keyed by their own Yjs clientID;
// setLocalStateField broadcasts, getStates() reads everyone else's.
export function usePresence(
  session: YjsRoomSession,
  currentUser: CurrentUserPresence,
): { presentUsers: UserPresence[]; updateLocalCursor: (point: Point) => void } {
  const { provider } = session;
  const [presentUsers, setPresentUsers] = useState<UserPresence[]>([]);

  useEffect(() => {
    const awareness = provider.awareness;
    if (!awareness) return;

    const handleChange = () => {
      const others: UserPresence[] = [];
      awareness.getStates().forEach((state, clientId) => {
        if (clientId === awareness.clientID) return;
        const cursor = state.cursor as AwarenessCursorState | undefined;
        if (!cursor) return;
        others.push({
          id: cursor.userId,
          name: cursor.username,
          cursorX: cursor.cursorX,
          cursorY: cursor.cursorY,
          color: PRESENCE_COLOR_HEX[cursor.color],
          colorName: cursor.color,
        });
      });
      setPresentUsers(others);
    };

    awareness.on('change', handleChange);
    handleChange();

    return () => awareness.off('change', handleChange);
  }, [provider]);

  const updateLocalCursor = useCallback(
    (point: Point) => {
      const cursor: AwarenessCursorState = {
        userId: currentUser.id,
        username: currentUser.username,
        color: currentUser.color,
        cursorX: point.x,
        cursorY: point.y,
      };
      provider.awareness?.setLocalStateField('cursor', cursor);
    },
    [provider, currentUser.id, currentUser.username, currentUser.color],
  );

  return { presentUsers, updateLocalCursor };
}
