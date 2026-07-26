import 'express-async-errors';
import express, { type Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { swaggerConfig } from './swagger';
import { env } from './lib/env';
import { logger } from './lib/logger';
import { authRouter } from './routes/auth';
import { assetsProxyRouter } from './routes/assets';
import { roomsProxyRouter } from './routes/rooms';
import { usersRouter } from './routes/users';
import { errorHandler } from './middleware/error';

const app: Express = express();

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'api-gateway' }));

// Proxy routes must be registered before express.json(): http-proxy-middleware
// streams the raw request body to the upstream, and a body-parser upstream of
// it would already have consumed that stream.
// assetsProxyRouter (/rooms/:id/assets*) must come before roomsProxyRouter
// (/rooms*) -- Express checks middleware in registration order, and the
// broader /rooms prefix would otherwise swallow asset requests first.
app.use(authRouter);
app.use(assetsProxyRouter);
app.use(roomsProxyRouter);

app.use(express.json());

// ── Swagger documentation ───────────────────────────────────────────────────
const swaggerSpec = swaggerJsdoc(swaggerConfig);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(usersRouter);

app.use(errorHandler);

if (require.main === module) {
  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'api-gateway listening');
  });
}

export default app;
