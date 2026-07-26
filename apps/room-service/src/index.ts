import 'express-async-errors';
import express, {Application} from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { swaggerConfig } from './swagger';
import { env } from './lib/env';
import { logger } from './lib/logger';
import { roomsRouter } from './routes/rooms';
import { membersRouter } from './routes/members';
import { inviteRouter } from './routes/invite';
import { errorHandler } from './middleware/error';

const app: Application = express();
app.use(express.json());

// ── Swagger documentation ───────────────────────────────────────────────────
const swaggerSpec = swaggerJsdoc(swaggerConfig);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'room-service' }));
app.use(roomsRouter);
app.use(membersRouter);
app.use(inviteRouter);

app.use(errorHandler);

if (require.main === module) {
  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'room-service listening');
  });
}

export default app;
