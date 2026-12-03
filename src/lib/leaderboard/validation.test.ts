import { describe, expect, it } from 'vitest';
import { validatePseudo, validateSubmission } from './validation.ts';

const VALID = {
  pseudo: '  Zoé   42 ',
  levelId: 'reserves',
  score: 120,
  durationMs: 45_000,
  doors: 3,
};

describe('validatePseudo', () => {
  it('normalise et accepte les lettres accentuées', () => {
    expect(validatePseudo('  Zoé   42 ')).toBe('Zoé 42');
    expect(validatePseudo('a_b-c')).toBe('a_b-c');
  });

  it('refuse les pseudos invalides', () => {
    expect(validatePseudo('ab')).toBeNull();
    expect(validatePseudo('<script>')).toBeNull();
    expect(validatePseudo('x'.repeat(17))).toBeNull();
    expect(validatePseudo(42)).toBeNull();
  });
});

describe('validateSubmission', () => {
  it('accepte une soumission correcte', () => {
    expect(validateSubmission(VALID)).toEqual({ ok: true, value: { ...VALID, pseudo: 'Zoé 42' } });
  });

  it('liste toutes les erreurs', () => {
    const result = validateSubmission({
      pseudo: '',
      levelId: 'NOPE!',
      score: 1.5,
      durationMs: 10,
      doors: -1,
    });
    expect(result).toMatchObject({ ok: false, errors: expect.any(Array) });
    expect(result.ok ? [] : result.errors).toHaveLength(5);
  });

  it('refuse ce qui n’est pas un objet', () => {
    expect(validateSubmission(null)).toEqual({ ok: false, errors: ['Requête invalide'] });
    expect(validateSubmission('score')).toEqual({ ok: false, errors: ['Requête invalide'] });
  });
});
