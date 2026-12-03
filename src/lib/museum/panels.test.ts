import { describe, expect, it } from 'vitest';
import { PANEL_PATHS, isPanelId, panelForPath } from './panels.ts';

describe('panelForPath', () => {
  it('affiche le hall seul à la racine', () => {
    expect(panelForPath('/')).toBeNull();
    expect(panelForPath('')).toBeNull();
  });

  it('ouvre le panneau de chaque adresse, avec ou sans barre finale', () => {
    for (const [id, path] of Object.entries(PANEL_PATHS)) {
      expect(panelForPath(path)).toBe(id);
      expect(panelForPath(`${path}/`)).toBe(id);
    }
  });

  it('suit les alias et signale les adresses inconnues', () => {
    expect(panelForPath('/classement')).toBe('accueil');
    expect(panelForPath('/visite')).toBe('dedale');
    expect(panelForPath('/salles')).toBe('introuvable');
  });
});

describe('isPanelId', () => {
  it('reconnaît les panneaux ouvrables depuis une borne', () => {
    expect(isPanelId('casino')).toBe(true);
    expect(isPanelId('introuvable')).toBe(false);
    expect(isPanelId('toString')).toBe(false);
  });
});
