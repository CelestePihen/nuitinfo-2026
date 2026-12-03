import { DatabaseSync } from 'node:sqlite';
import type { ScoreSubmission } from '../lib/leaderboard/validation.ts';

export interface ScoreEntry {
  readonly pseudo: string;
  readonly score: number;
  readonly durationMs: number;
  readonly doors: number;
  readonly createdAt: string;
}

export interface ScoreStore {
  insert(submission: ScoreSubmission, now: Date): void;
  top(levelId: string, limit: number): ScoreEntry[];
  /** GDPR purge: deletes scores older than `cutoff`. Returns the number of deleted rows. */
  purgeOlderThan(cutoff: Date): number;
  /** Right to erasure: deletes every score of a nickname. */
  deleteByPseudo(pseudo: string): number;
  close(): void;
}

/** Leaderboard stored in SQLite (built-in node:sqlite module, no dependency). */
export function createSqliteStore(path: string): ScoreStore {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      level_id TEXT NOT NULL,
      pseudo TEXT NOT NULL,
      score INTEGER NOT NULL,
      duration_ms INTEGER NOT NULL,
      doors INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_scores_level ON scores (level_id, score DESC, duration_ms ASC);
    CREATE INDEX IF NOT EXISTS idx_scores_created ON scores (created_at);
  `);

  const insertStmt = db.prepare(
    'INSERT INTO scores (level_id, pseudo, score, duration_ms, doors, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  );
  const topStmt = db.prepare(
    `SELECT pseudo, score, duration_ms AS durationMs, doors, created_at AS createdAt
     FROM scores WHERE level_id = ? ORDER BY score DESC, duration_ms ASC LIMIT ?`,
  );
  const purgeStmt = db.prepare('DELETE FROM scores WHERE created_at < ?');
  const deleteStmt = db.prepare('DELETE FROM scores WHERE pseudo = ?');

  return {
    insert(submission, now) {
      insertStmt.run(
        submission.levelId,
        submission.pseudo,
        submission.score,
        submission.durationMs,
        submission.doors,
        now.toISOString(),
      );
    },
    top(levelId, limit) {
      return topStmt.all(levelId, limit) as unknown as ScoreEntry[];
    },
    purgeOlderThan(cutoff) {
      return Number(purgeStmt.run(cutoff.toISOString()).changes);
    },
    deleteByPseudo(pseudo) {
      return Number(deleteStmt.run(pseudo).changes);
    },
    close() {
      db.close();
    },
  };
}
