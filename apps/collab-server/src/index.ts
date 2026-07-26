import { Server } from '@hocuspocus/server';
import { env } from './lib/env';
import { logger } from './lib/logger';
import { onAuthenticate } from './hooks/auth';

const server = new Server({
  port: env.PORT,
  onAuthenticate,
});

if (require.main === module) {
  server.listen().then(() => {
    logger.info({ port: env.PORT }, 'collab-server listening');
  });
}

export default server;
