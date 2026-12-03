/** Score validation shared by client and server (Lasergame challenge). */
export interface ScoreSubmission {
  readonly pseudo: string;
  readonly levelId: string;
  readonly score: number;
  readonly durationMs: number;
  readonly doors: number;
}

export type ValidationResult<T> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly errors: string[] };

/** Nickname: 3 to 16 letters, digits, spaces, _ or -. Players should not use their real name (GDPR). */
export const PSEUDO_PATTERN = /^[\p{L}\p{N}_ -]{3,16}$/u;
const LEVEL_PATTERN = /^[a-z0-9-]{1,32}$/;

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export function validatePseudo(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const pseudo = value.trim().replace(/\s+/g, ' ');
  return PSEUDO_PATTERN.test(pseudo) ? pseudo : null;
}

export function validateSubmission(input: unknown): ValidationResult<ScoreSubmission> {
  if (typeof input !== 'object' || input === null)
    return { ok: false, errors: ['Requête invalide'] };
  const value = input as Record<string, unknown>;
  const errors: string[] = [];

  const pseudo = validatePseudo(value.pseudo);
  if (pseudo === null)
    errors.push('Pseudo : 3 à 16 caractères (lettres, chiffres, espace, _ ou -)');
  if (typeof value.levelId !== 'string' || !LEVEL_PATTERN.test(value.levelId))
    errors.push('Niveau inconnu');
  if (!isIntegerInRange(value.score, -100_000, 1_000_000)) errors.push('Score hors limites');
  if (!isIntegerInRange(value.durationMs, 1_000, 3_600_000)) errors.push('Durée hors limites');
  if (!isIntegerInRange(value.doors, 0, 100)) errors.push('Nombre de portes hors limites');

  if (errors.length > 0 || pseudo === null) return { ok: false, errors };
  return {
    ok: true,
    value: {
      pseudo,
      levelId: value.levelId as string,
      score: value.score as number,
      durationMs: value.durationMs as number,
      doors: value.doors as number,
    },
  };
}
