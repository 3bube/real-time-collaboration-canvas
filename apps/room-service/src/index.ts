import 'express-async-errors';
import express, {Application} from 'express';
import { env } from './lib/env';
import { logger } from './lib/logger';
import { roomsRouter } from './routes/rooms';
import { errorHandler } from './middleware/error';

const app: Application = express();
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'room-service' }));
app.use(roomsRouter);

app.use(errorHandler);

if (require.main === module) {
  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'room-service listening');
  });
}

export default app;
