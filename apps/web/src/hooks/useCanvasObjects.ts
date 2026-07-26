'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import type { YjsRoomSession } from '@/lib/yjs-provider';

export interface UseCanvasObjectsResult {
  objects: CanvasObject[];
  selectedId: string | null;
  selectedObject: CanvasObject | null;
  addObject: (object: CanvasObject) => void;
  updateObject: (id: string, updater: (object: CanvasObject) => CanvasObject) => void;
  removeObject: (id: string) => void;
  selectObject: (id: string | null) => void;
  importObjects: (objects: CanvasObject[]) => void;
}

// Yjs-backed CRUD store for canvas objects (Phase 3) -- reads/writes through
// session.objectsMap so every edit syncs to every connected client via
// collab-server. Keeps the exact interface the Phase-2 local-state version
// exposed, per that version's own design note, so CanvasStage/ObjectRenderer
// and RoomCanvas's tracked-history wrappers never had to change.
export function useCanvasObjects(session: YjsRoomSession): UseCanvasObjectsResult {
  const { objectsMap } = session;
  const [objects, setObjects] = useState<CanvasObject[]>(() => Array.from(objectsMap.values()));
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const syncFromMap = () => setObjects(Array.from(objectsMap.values()));
    syncFromMap();
    objectsMap.observe(syncFromMap);
    return () => objectsMap.unobserve(syncFromMap);
  }, [objectsMap]);

  const addObject = useCallback(
    (object: CanvasObject) => {
      objectsMap.set(object.id, object);
    },
    [objectsMap],
  );

  const updateObject = useCallback(
    (id: string, updater: (object: CanvasObject) => CanvasObject) => {
      const current = objectsMap.get(id);
      if (!current) return;
      objectsMap.set(id, { ...updater(current), updatedAt: new Date().toISOString() });
    },
    [objectsMap],
  );

  const removeObject = useCallback(
    (id: string) => {
      objectsMap.delete(id);
      setSelectedId((current) => (current === id ? null : current));
    },
    [objectsMap],
  );

  const selectObject = useCallback((id: string | null) => {
    setSelectedId(id);
  }, []);

  const importObjects = useCallback(
    (imported: CanvasObject[]) => {
      session.doc.transact(() => {
        Array.from(objectsMap.keys()).forEach((key) => objectsMap.delete(key));
        imported.forEach((object) => objectsMap.set(object.id, object));
      });
      setSelectedId(null);
    },
    [objectsMap, session.doc],
  );

  const selectedObject = useMemo(
    () => objects.find((object) => object.id === selectedId) ?? null,
    [objects, selectedId],
  );

  return { objects, selectedId, selectedObject, addObject, updateObject, removeObject, selectObject, importObjects };
}
