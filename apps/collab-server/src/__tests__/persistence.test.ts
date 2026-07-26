import * as Y from 'yjs';
import { loadDocumentState, storeDocumentState } from '../lib/persistence';
import { prismaMock } from '../lib/prisma-mock';

describe('loadDocumentState', () => {
  it('returns null when no document is stored for the room', async () => {
    prismaMock.canvasDocument.findUnique.mockResolvedValue(null);

    const state = await loadDocumentState('room_abc');

    expect(state).toBeNull();
  });

  it('returns the stored bytes as a Uint8Array that Yjs can apply', async () => {
    const source = new Y.Doc();
    source.getMap('canvas-objects').set('object-1', { id: 'object-1' });
    const encoded = Y.encodeStateAsUpdate(source);

    prismaMock.canvasDocument.findUnique.mockResolvedValue({
      roomId: 'room_abc',
      doc: Buffer.from(encoded),
      updatedAt: new Date(),
    });

    const state = await loadDocumentState('room_abc');
    expect(state).not.toBeNull();

    const restored = new Y.Doc();
    Y.applyUpdate(restored, state!);
    expect(restored.getMap('canvas-objects').get('object-1')).toEqual({ id: 'object-1' });
  });
});

describe('storeDocumentState', () => {
  it('upserts the encoded document state for the room', async () => {
    const doc = new Y.Doc();
    doc.getMap('canvas-objects').set('object-1', { id: 'object-1' });

    prismaMock.canvasDocument.upsert.mockResolvedValue({
      roomId: 'room_abc',
      doc: Buffer.from(Y.encodeStateAsUpdate(doc)),
      updatedAt: new Date(),
    });

    await storeDocumentState('room_abc', doc);

    expect(prismaMock.canvasDocument.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ where: { roomId: 'room_abc' } }),
    );
  });
});
