import { describe, expect, it } from 'vitest';
import { SUMMON_LINE, priorityThreshold, reactTo } from './brain.ts';
import { DEFAULT_PREFERENCES } from './preferences.ts';

const normal = DEFAULT_PREFERENCES;
const discreet = { ...normal, verbosity: 0 as const };
const chatty = { ...normal, verbosity: 2 as const };

describe('Mnémo réagit au contexte', () => {
  it('présente les lieux clés', () => {
    expect(reactTo({ type: 'place', place: 'dedale' }, normal)).toContain('ZQSD');
    expect(reactTo({ type: 'place', place: 'hall' }, normal)).toContain('Espace');
    expect(reactTo({ type: 'place', place: 'casino' }, normal)).toContain('bluffer');
    expect(reactTo({ type: 'place', place: 'galerie' }, normal)).toContain('socle');
    expect(reactTo({ type: 'place', place: 'nulle-part' }, normal)).toBeNull();
    expect(reactTo({ type: 'place', place: 'toString' }, normal)).toBeNull();
    expect(reactTo({ type: 'place', place: 'dedale' }, normal)).toContain('2046');
    expect(reactTo({ type: 'place', place: 'cosmos' }, normal)).toContain('Cosmos');
    expect(reactTo({ type: 'place', place: 'auditorium' }, normal)).toContain('pitch');
  });

  it('signale les erreurs même en mode discret', () => {
    expect(reactTo({ type: 'error', message: 'pseudo invalide' }, discreet)).toContain(
      'pseudo invalide',
    );
  });

  it('félicite selon le niveau de bavardage', () => {
    expect(reactTo({ type: 'success', message: 'ok' }, normal)).toContain('Bien joué');
    expect(reactTo({ type: 'success', message: 'ok' }, discreet)).toBeNull();
  });

  it('ne relance l’utilisateur inactif qu’en mode bavard', () => {
    expect(reactTo({ type: 'idle', seconds: 30 }, chatty)).toContain('plan du musée');
    expect(reactTo({ type: 'idle', seconds: 30 }, normal)).toBeNull();
  });

  it('se tait quand elle est coupée', () => {
    expect(
      reactTo({ type: 'easterEgg', message: 'surprise' }, { ...normal, enabled: false }),
    ).toBeNull();
    expect(reactTo({ type: 'easterEgg', message: 'surprise' }, normal)).toBe('surprise');
    expect(reactTo({ type: 'summon' }, discreet)).toBe(SUMMON_LINE);
  });

  it('insiste en mode Clippy', () => {
    const clippy = { ...discreet, clippyMode: true };
    expect(priorityThreshold(clippy)).toBe(0);
    expect(reactTo({ type: 'idle', seconds: 30 }, clippy)).toContain('Vraiment ?');
  });
});
