import { Server } from '@hocuspocus/server';
import * as Y from 'yjs';
import { env } from './lib/env';
import { logger } from './lib/logger';
import { onAuthenticate } from './hooks/auth';
import { loadDocumentState, storeDocumentState } from './lib/persistence';

const server = new Server({
  port: env.PORT,
  onAuthenticate,
  async onLoadDocument({ documentName, document }) {
    const state = await loadDocumentState(documentName);
    if (state) {
      Y.applyUpdate(document, state);
    }
    return document;
  },
  async onStoreDocument({ documentName, document }) {
    await storeDocumentState(documentName, document);
  },
});

if (require.main === module) {
  server.listen().then(() => {
    logger.info({ port: env.PORT }, 'collab-server listening');
  });
}

export default server;
