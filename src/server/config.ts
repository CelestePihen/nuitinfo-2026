import { join } from 'node:path';

export interface ServerConfig {
  readonly port: number;
  readonly dataDir: string;
  readonly retentionDays: number;
  readonly geminiApiKey: string | null;
  readonly geminiModel: string;
  readonly staticDir: string;
}

export function readConfig(env: NodeJS.ProcessEnv, cwd: string): ServerConfig {
  const port = Number.parseInt(env.PORT ?? '3000', 10);
  const retentionDays = Number.parseInt(env.SCORE_RETENTION_DAYS ?? '30', 10);
  return {
    port: Number.isFinite(port) ? port : 3000,
    dataDir: env.DATA_DIR ?? join(cwd, 'data'),
    retentionDays: Number.isFinite(retentionDays) && retentionDays > 0 ? retentionDays : 30,
    geminiApiKey: env.GEMINI_API_KEY?.trim() || null,
    geminiModel: env.GEMINI_MODEL?.trim() || 'gemini-flash-latest',
    staticDir: join(cwd, 'dist'),
  };
}

export function retentionCutoff(now: Date, retentionDays: number): Date {
  return new Date(now.getTime() - retentionDays * 24 * 60 * 60 * 1000);
}
