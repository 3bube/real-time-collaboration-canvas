import * as Y from 'yjs';
import { renderHook, act } from '@testing-library/react';
import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import { useCanvasObjects } from '../useCanvasObjects';
import type { YjsRoomSession } from '@/lib/yjs-provider';

function buildTestSession(): YjsRoomSession {
  const doc = new Y.Doc();
  const objectsMap = doc.getMap<CanvasObject>('canvas-objects');
  return {
    doc,
    objectsMap,
    provider: {} as unknown as YjsRoomSession['provider'],
    destroy: () => doc.destroy(),
  };
}

function makeSticky(id: string, content = 'note'): CanvasObject {
  return {
    id,
    roomId: 'room_1',
    type: 'sticky',
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, width: 200, height: 200 },
    zIndex: 0,
    createdBy: 'user_1',
    updatedAt: '2026-07-25T00:00:00.000Z',
    data: { title: 'Note', content, color: '#ffff00', mode: 'type', strokes: [] },
  };
}

describe('useCanvasObjects', () => {
  it('starts with no objects and nothing selected', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));

    expect(result.current.objects).toEqual([]);
    expect(result.current.selectedId).toBeNull();
    expect(result.current.selectedObject).toBeNull();
  });

  it('addObject writes into the Yjs map and appends to objects', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));

    act(() => result.current.addObject(makeSticky('a')));

    expect(result.current.objects).toHaveLength(1);
    expect(result.current.objects[0].id).toBe('a');
    expect(session.objectsMap.get('a')).toEqual(makeSticky('a'));
  });

  it('reflects a remote change written directly to the Yjs map', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));

    act(() => {
      session.objectsMap.set('a', makeSticky('a'));
    });

    expect(result.current.objects).toEqual([makeSticky('a')]);
  });

  it('updateObject applies the updater only to the matching object', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));
    act(() => {
      result.current.addObject(makeSticky('a', 'first'));
      result.current.addObject(makeSticky('b', 'second'));
    });

    act(() =>
      result.current.updateObject('a', (object) =>
        object.type === 'sticky' ? { ...object, data: { ...object.data, content: 'changed' } } : object,
      ),
    );

    const a = result.current.objects.find((o) => o.id === 'a');
    const b = result.current.objects.find((o) => o.id === 'b');
    expect(a?.type === 'sticky' && a.data.content).toBe('changed');
    expect(b?.type === 'sticky' && b.data.content).toBe('second');
  });

  it('updateObject refreshes updatedAt', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));
    act(() => result.current.addObject(makeSticky('a')));

    act(() => result.current.updateObject('a', (object) => object));

    expect(result.current.objects[0].updatedAt).not.toBe('2026-07-25T00:00:00.000Z');
  });

  it('removeObject removes the matching object', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));
    act(() => {
      result.current.addObject(makeSticky('a'));
      result.current.addObject(makeSticky('b'));
    });

    act(() => result.current.removeObject('a'));

    expect(result.current.objects.map((o) => o.id)).toEqual(['b']);
  });

  it('selectObject sets selectedId and selectedObject', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));
    act(() => result.current.addObject(makeSticky('a')));

    act(() => result.current.selectObject('a'));

    expect(result.current.selectedId).toBe('a');
    expect(result.current.selectedObject?.id).toBe('a');
  });

  it('selectObject(null) clears the selection', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));
    act(() => result.current.addObject(makeSticky('a')));
    act(() => result.current.selectObject('a'));

    act(() => result.current.selectObject(null));

    expect(result.current.selectedId).toBeNull();
    expect(result.current.selectedObject).toBeNull();
  });

  it('removing the selected object clears the selection', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));
    act(() => result.current.addObject(makeSticky('a')));
    act(() => result.current.selectObject('a'));

    act(() => result.current.removeObject('a'));

    expect(result.current.selectedId).toBeNull();
  });

  it('importObjects replaces the full set atomically', () => {
    const session = buildTestSession();
    const { result } = renderHook(() => useCanvasObjects(session));
    act(() => result.current.addObject(makeSticky('a')));

    const replacement = makeSticky('b');
    act(() => result.current.importObjects([replacement]));

    expect(result.current.objects).toEqual([replacement]);
  });
});
