import 'express-async-errors';
import express, {Application} from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { swaggerConfig } from './swagger';
import { sessionRouter } from './routes/session';
import { errorHandler } from './middleware/error';
import { env } from './lib/env';
import { logger } from './lib/logger';

const app: Application = express();
app.use(express.json());

// ── Swagger documentation ───────────────────────────────────────────────────
const swaggerSpec = swaggerJsdoc(swaggerConfig);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ── Routes ──────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'auth-service' }));
app.use('/', sessionRouter);

// ── Error handler (must be last) ────────────────────────────────────────────
app.use(errorHandler);

if (require.main === module) {
  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'auth-service listening');
  });
}

export default app;
