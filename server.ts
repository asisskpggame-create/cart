import { configureProxy } from './src/server/config/proxy';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { envConfig } from './src/server/config/env';
import { logger } from './src/server/common/logger';
import { requestContextMiddleware } from './src/server/middleware/request-context';
import { healthRouter } from './src/server/modules/health/health.routes';
import { databaseRouter } from './src/server/modules/database/database.routes';
import { inviteRouter } from './src/server/modules/invite/invite.routes.ts';
import { apiNotFoundHandler, centralizedErrorHandler } from './src/server/middleware/error-handler';

import { mediaRouter } from './src/server/modules/invite/media.routes';

async function startServer(): Promise<void> {
  const app = express();
  configureProxy(app);

  app.disable('x-powered-by');
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  // Request context, security headers & structured access logs
  app.use(requestContextMiddleware);

  // Mount API v1 routes
  app.use('/api/v1', healthRouter);
  app.use('/api/v1', databaseRouter);
  app.use('/api/v1', mediaRouter);
  app.use('/api/v1', inviteRouter);
  app.use('/api', apiNotFoundHandler);

  if (envConfig.nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (!fs.existsSync(path.join(distPath, 'index.html'))) {
      throw new Error('Production frontend missing: run npm run build before starting.');
    }
    {
      // Vite fingerprints built assets. Never return the SPA for a missing JS/CSS/font.
      app.use('/assets', express.static(path.join(distPath, 'assets'), {
        immutable: true, maxAge: '1y', fallthrough: true,
      }), (_req, res) => { res.sendStatus(404); });
      app.use(express.static(distPath, { maxAge: 0, setHeaders: (res, file) => {
        if (file.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
      } }));
      app.get('*', (_req, res) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  // Centralized Error Handling Middleware
  app.use(centralizedErrorHandler);

  const server = app.listen(envConfig.port, '0.0.0.0', () => {
    logger.info(
      `Invitation Platform Server started on http://0.0.0.0:${envConfig.port} [${envConfig.nodeEnv}]`,
      {
        module: 'bootstrap',
        meta: {
          port: envConfig.port,
          nodeEnv: envConfig.nodeEnv,
          timezone: envConfig.defaultTimezone,
          queueDriver: envConfig.queueDriver,
          paymentGateway: envConfig.paymentGatewayProvider,
        },
      }
    );
  });
  let stopping = false;
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    logger.info('Shutdown requested', { module: 'bootstrap' });
    const deadline = setTimeout(() => process.exit(1), 10000);
    deadline.unref();
    server.close(() => process.exit(0));
    server.closeIdleConnections();
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  logger.error('Fatal error during server bootstrap', {
    module: 'bootstrap',
    meta: { error: err instanceof Error ? err.message : String(err) },
  });
  process.exit(1);
});
