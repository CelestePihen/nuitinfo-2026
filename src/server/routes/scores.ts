import type { FastifyInstance } from 'fastify';
import { validateSubmission } from '../../lib/leaderboard/validation.ts';
import type { ScoreStore } from '../store.ts';

const LEVEL_ID = /^[a-z0-9-]{1,32}$/;

export function registerScoreRoutes(app: FastifyInstance, store: ScoreStore): void {
  app.get<{ Querystring: { level?: string; limit?: string } }>(
    '/api/scores',
    async (request, reply) => {
      const level = request.query.level ?? 'reserves';
      if (!LEVEL_ID.test(level)) return reply.code(400).send({ error: 'Niveau invalide' });
      const limit = Math.min(
        50,
        Math.max(1, Number.parseInt(request.query.limit ?? '20', 10) || 20),
      );
      return { level, scores: store.top(level, limit) };
    },
  );

  app.post(
    '/api/scores',
    { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } },
    async (request, reply) => {
      const result = validateSubmission(request.body);
      if (!result.ok) return reply.code(400).send({ errors: result.errors });
      store.insert(result.value, new Date());
      return reply.code(201).send({ saved: true });
    },
  );
}
