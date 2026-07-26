import * as Y from 'yjs';
import { prisma } from './db';

export async function loadDocumentState(roomId: string): Promise<Uint8Array | null> {
  const record = await prisma.canvasDocument.findUnique({ where: { roomId } });
  if (!record) return null;
  return new Uint8Array(record.doc);
}

export async function storeDocumentState(roomId: string, document: Y.Doc): Promise<void> {
  const state = Buffer.from(Y.encodeStateAsUpdate(document));
  await prisma.canvasDocument.upsert({
    where: { roomId },
    create: { roomId, doc: state },
    update: { doc: state },
  });
}
