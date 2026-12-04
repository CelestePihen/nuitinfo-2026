import type { FastifyInstance } from 'fastify';
import { getInvention, isFromTheFuture } from '../../content/inventions.ts';
import type { AiClient } from '../gemini.ts';

const SYSTEM_INSTRUCTION = [
  'Tu es le croupier holographique du « Grand Casino du Temps », dans un musée des réussites de l’Humanité (2006-2046).',
  'Le joueur doit deviner si une invention a déjà eu lieu ou si c’est un souvenir du futur.',
  'Réponds en français, en 2 phrases maximum, ton joueur et bienveillant, accessible à tous les âges.',
  'Ne révèle jamais directement la bonne réponse.',
].join(' ');

type HintMode = 'hint' | 'bluff';

export function buildPrompt(
  title: string,
  description: string,
  future: boolean,
  mode: HintMode,
): string {
  const truth = future
    ? 'C’est un souvenir du futur (après 2026).'
    : 'C’est une réussite déjà accomplie (2006-2026).';
  const task =
    mode === 'hint'
      ? 'Donne un indice subtil et utile qui aide à trouver la bonne réponse.'
      : 'Bluffe : donne un indice crédible qui pousse vers la mauvaise réponse, avec un clin d’œil.';
  return `Invention : « ${title} » — ${description}\nVérité (secrète) : ${truth}\nConsigne : ${task}`;
}

/**
 * The prompt is built only from museum content:
 * no free text and no personal data is ever sent to the AI (GDPR, prompt injection).
 */
export function registerAiRoutes(app: FastifyInstance, ai: AiClient | null): void {
  app.post<{ Body: { inventionId?: unknown; mode?: unknown } }>(
    '/api/ai/croupier',
    { config: { rateLimit: { max: 12, timeWindow: '1 minute' } } },
    async (request, reply) => {
      const { inventionId, mode } = request.body ?? {};
      if (typeof inventionId !== 'string')
        return reply.code(400).send({ error: 'inventionId manquant' });
      if (mode !== 'hint' && mode !== 'bluff')
        return reply.code(400).send({ error: 'mode : hint ou bluff' });
      const invention = getInvention(inventionId);
      if (!invention) return reply.code(404).send({ error: 'Invention inconnue' });
      if (!ai) return reply.code(503).send({ error: 'Croupier IA indisponible' });

      try {
        const prompt = buildPrompt(
          invention.title,
          invention.description,
          isFromTheFuture(invention),
          mode,
        );
        return { mode, text: await ai.generate(prompt, SYSTEM_INSTRUCTION) };
      } catch (error) {
        request.log.warn({ err: error }, 'Appel IA en échec');
        return reply.code(503).send({ error: 'Croupier IA indisponible' });
      }
    },
  );
}
