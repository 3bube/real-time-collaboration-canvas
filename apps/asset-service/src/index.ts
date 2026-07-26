import 'express-async-errors';
import express, { type Express } from 'express';
import { env } from './lib/env';
import { logger } from './lib/logger';
import { assetsRouter } from './routes/assets';
import { errorHandler } from './middleware/error';

const app: Express = express();
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'asset-service' }));
app.use(assetsRouter);

app.use(errorHandler);

if (require.main === module) {
  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'asset-service listening');
  });
}

export default app;
