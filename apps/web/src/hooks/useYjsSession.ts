'use client';

import { useEffect, useState } from 'react';
import { createYjsRoomSession, type YjsRoomSession } from '@/lib/yjs-provider';

export function useYjsSession(roomId: string, token: string): YjsRoomSession | null {
  const [session, setSession] = useState<YjsRoomSession | null>(null);

  useEffect(() => {
    const created = createYjsRoomSession(roomId, token);
    setSession(created);

    return () => {
      created.destroy();
      setSession(null);
    };
  }, [roomId, token]);

  return session;
}
