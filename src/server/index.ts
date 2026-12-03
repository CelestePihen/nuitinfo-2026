import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { buildApp } from './app.ts';
import { readConfig, retentionCutoff } from './config.ts';
import { createGeminiClient } from './gemini.ts';
import { createSqliteStore } from './store.ts';

const config = readConfig(process.env, process.cwd());
mkdirSync(config.dataDir, { recursive: true });
const store = createSqliteStore(join(config.dataDir, 'scores.sqlite'));
const ai = config.geminiApiKey
  ? createGeminiClient({ apiKey: config.geminiApiKey, model: config.geminiModel })
  : null;
const app = await buildApp({ store, ai, staticDir: config.staticDir, logger: true });

// GDPR purge at startup, then every hour.
const purge = () => store.purgeOlderThan(retentionCutoff(new Date(), config.retentionDays));
purge();
const purgeTimer = setInterval(purge, 60 * 60 * 1000);
purgeTimer.unref();

if (!ai) app.log.warn('GEMINI_API_KEY absente : le croupier IA est désactivé.');

const shutdown = async () => {
  await app.close();
  store.close();
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

await app.listen({ host: '0.0.0.0', port: config.port });
