import { describe, expect, it } from 'vitest';
import { priorityThreshold, reactTo } from './brain.ts';
import { DEFAULT_PREFERENCES } from './preferences.ts';

const normal = DEFAULT_PREFERENCES;
const discreet = { ...normal, verbosity: 0 as const };
const chatty = { ...normal, verbosity: 2 as const };

describe('Mnémo réagit au contexte', () => {
  it('présente les pages clés', () => {
    expect(reactTo({ type: 'page', page: '/visite' }, normal)).toContain('ZQSD');
    expect(reactTo({ type: 'page', page: '/inconnue' }, normal)).toBeNull();
    expect(reactTo({ type: 'page', page: '/visites' }, normal)).toContain('parcours');
    expect(reactTo({ type: 'page', page: '/visites/incontournables' }, normal)).toContain(
      'Suivant',
    );
    expect(reactTo({ type: 'page', page: '/salles/espace' }, normal)).toContain('permanente');
  });

  it('signale les erreurs même en mode discret', () => {
    expect(reactTo({ type: 'error', message: 'pseudo invalide' }, discreet)).toContain(
      'pseudo invalide',
    );
  });

  it('félicite selon le niveau de bavardage', () => {
    expect(reactTo({ type: 'success', message: 'ok' }, normal)).toContain('Bravo');
    expect(reactTo({ type: 'success', message: 'ok' }, discreet)).toBeNull();
  });

  it('ne relance l’utilisateur inactif qu’en mode bavard', () => {
    expect(reactTo({ type: 'idle', seconds: 30 }, chatty)).toContain('visite accessible');
    expect(reactTo({ type: 'idle', seconds: 30 }, normal)).toBeNull();
  });

  it('se tait quand elle est coupée', () => {
    expect(
      reactTo({ type: 'easterEgg', message: 'surprise' }, { ...normal, enabled: false }),
    ).toBeNull();
    expect(reactTo({ type: 'easterEgg', message: 'surprise' }, normal)).toBe('surprise');
  });

  it('insiste en mode Clippy', () => {
    const clippy = { ...discreet, clippyMode: true };
    expect(priorityThreshold(clippy)).toBe(0);
    expect(reactTo({ type: 'idle', seconds: 30 }, clippy)).toContain('Vraiment ?');
  });
});
