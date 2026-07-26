import * as Y from 'yjs';
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate } from 'y-protocols/awareness';
import { renderHook, act } from '@testing-library/react';
import { usePresence } from '../usePresence';
import type { YjsRoomSession } from '@/lib/yjs-provider';

function buildSessionWithAwareness(): { session: YjsRoomSession; awareness: Awareness } {
  const doc = new Y.Doc();
  const awareness = new Awareness(doc);
  const session: YjsRoomSession = {
    doc,
    objectsMap: doc.getMap('canvas-objects'),
    provider: { awareness } as unknown as YjsRoomSession['provider'],
    destroy: () => doc.destroy(),
  };
  return { session, awareness };
}

describe('usePresence', () => {
  it('broadcasts the local cursor via awareness.setLocalStateField', () => {
    const { session, awareness } = buildSessionWithAwareness();
    const { result } = renderHook(() =>
      usePresence(session, { id: 'guest_1', username: 'Ada', color: 'teal' }),
    );

    act(() => result.current.updateLocalCursor({ x: 10, y: 20 }));

    expect(awareness.getLocalState()?.cursor).toEqual({
      userId: 'guest_1',
      username: 'Ada',
      color: 'teal',
      cursorX: 10,
      cursorY: 20,
    });
  });

  it("reflects another client's awareness state as a present user", () => {
    const { session, awareness } = buildSessionWithAwareness();
    const { result } = renderHook(() =>
      usePresence(session, { id: 'guest_1', username: 'Ada', color: 'teal' }),
    );

    const remoteDoc = new Y.Doc();
    const remoteAwareness = new Awareness(remoteDoc);
    remoteAwareness.setLocalStateField('cursor', {
      userId: 'guest_2',
      username: 'Bo',
      color: 'sky',
      cursorX: 5,
      cursorY: 6,
    });

    act(() => {
      applyAwarenessUpdate(
        awareness,
        encodeAwarenessUpdate(remoteAwareness, [remoteAwareness.clientID]),
        null,
      );
    });

    expect(result.current.presentUsers).toHaveLength(1);
    expect(result.current.presentUsers[0]).toMatchObject({ id: 'guest_2', name: 'Bo' });
  });

  it('excludes the local client from presentUsers', () => {
    const { session } = buildSessionWithAwareness();
    const { result } = renderHook(() =>
      usePresence(session, { id: 'guest_1', username: 'Ada', color: 'teal' }),
    );

    act(() => result.current.updateLocalCursor({ x: 1, y: 1 }));

    expect(result.current.presentUsers).toHaveLength(0);
  });
});
