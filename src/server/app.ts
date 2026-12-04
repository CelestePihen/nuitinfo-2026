import { existsSync } from 'node:fs';
import { join } from 'node:path';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyInstance } from 'fastify';
import type { AiClient } from './gemini.ts';
import { registerAiRoutes } from './routes/ai.ts';
import { registerScoreRoutes } from './routes/scores.ts';
import type { ScoreStore } from './store.ts';

export interface AppOptions {
  readonly store: ScoreStore;
  readonly ai: AiClient | null;
  /** Built front-end folder (dist/). null = API only (dev, tests). */
  readonly staticDir: string | null;
  readonly logger?: boolean;
}

export async function buildApp(options: AppOptions): Promise<FastifyInstance> {
  const app = Fastify({
    trustProxy: true,
    bodyLimit: 16 * 1024,
    logger: options.logger
      ? {
          // GDPR: never log visitors' IP address or headers.
          serializers: {
            req: (req) => ({ method: req.method, url: req.url }),
            res: (res) => ({ statusCode: res.statusCode }),
          },
        }
      : false,
  });

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        // Helmet adds it by default: it would rewrite assets to https and break the site served over plain http.
        upgradeInsecureRequests: null,
      },
    },
    crossOriginEmbedderPolicy: false,
  });
  // Rate-limit counters (per IP) stay in memory for a few minutes, for security purposes only.
  await app.register(rateLimit, { global: false });

  app.get('/api/health', async () => ({ status: 'ok' }));
  registerScoreRoutes(app, options.store);
  registerAiRoutes(app, options.ai);

  const staticDir = options.staticDir;
  if (staticDir && existsSync(join(staticDir, 'index.html'))) {
    await app.register(fastifyStatic, { root: staticDir, wildcard: false });
    // Single-page app: any unknown route outside /api returns index.html (the front end renders its own 404).
    app.setNotFoundHandler((request, reply) => {
      if (request.method === 'GET' && !request.url.startsWith('/api/'))
        return reply.sendFile('index.html');
      return reply.code(404).send({ error: 'Introuvable' });
    });
  } else {
    app.setNotFoundHandler((_request, reply) => reply.code(404).send({ error: 'Introuvable' }));
  }

  return app;
}
