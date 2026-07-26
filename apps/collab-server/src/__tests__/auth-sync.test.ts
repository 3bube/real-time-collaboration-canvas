import { Server } from '@hocuspocus/server';
import { HocuspocusProvider } from '@hocuspocus/provider';
import * as Y from 'yjs';
import jwt from 'jsonwebtoken';
import { onAuthenticate } from '../hooks/auth';

const TEST_PORT = 5998;

describe('collab-server authentication and sync', () => {
  let server: Server;

  beforeAll(async () => {
    server = new Server({ port: TEST_PORT, onAuthenticate });
    await server.listen();
  });

  afterAll(async () => {
    await server.destroy();
  });

  it('rejects a connection with an invalid token', (done) => {
    const doc = new Y.Doc();
    const provider = new HocuspocusProvider({
      url: `ws://127.0.0.1:${TEST_PORT}`,
      name: 'room_test_reject',
      document: doc,
      token: 'not-a-real-token',
      onAuthenticationFailed: () => {
        provider.destroy();
        done();
      },
      onAuthenticated: () => {
        provider.destroy();
        done(new Error('expected authentication to fail for an invalid token'));
      },
    });
  });

  it('syncs a canvas-object update from one authenticated client to another', (done) => {
    const token = jwt.sign(
      { sub: 'guest_1', username: 'Ada', isGuest: true },
      process.env.JWT_SECRET as string,
    );

    const docA = new Y.Doc();
    const providerA = new HocuspocusProvider({
      url: `ws://127.0.0.1:${TEST_PORT}`,
      name: 'room_test_sync',
      document: docA,
      token,
    });

    const docB = new Y.Doc();
    const providerB = new HocuspocusProvider({
      url: `ws://127.0.0.1:${TEST_PORT}`,
      name: 'room_test_sync',
      document: docB,
      token,
    });

    const mapB = docB.getMap('canvas-objects');
    mapB.observe(() => {
      if (mapB.get('object-1')) {
        expect(mapB.get('object-1')).toEqual({ id: 'object-1', name: 'from A' });
        providerA.destroy();
        providerB.destroy();
        done();
      }
    });

    providerA.on('synced', () => {
      docA.getMap('canvas-objects').set('object-1', { id: 'object-1', name: 'from A' });
    });
  });
});
