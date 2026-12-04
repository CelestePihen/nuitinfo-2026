import { describe, expect, it } from 'vitest';
import { PANEL_PATHS, isPanelId, isRoomPanel, panelForPath } from './panels.ts';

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
    expect(panelForPath('/salle-perdue')).toBe('introuvable');
  });
});

describe('isPanelId', () => {
  it('reconnaît les panneaux ouvrables depuis une borne', () => {
    expect(isPanelId('casino')).toBe(true);
    expect(isPanelId('introuvable')).toBe(false);
    expect(isPanelId('toString')).toBe(false);
  });
});

describe('salles de la galerie', () => {
  it('ouvre chaque salle thématique à son adresse', () => {
    expect(panelForPath('/salles/cosmos')).toBe('cosmos');
    expect(panelForPath('/salles/agora/')).toBe('agora');
    expect(panelForPath('/auditorium')).toBe('auditorium');
    expect(panelForPath('/pitch')).toBe('pitch');
    expect(isRoomPanel('vivant')).toBe(true);
    expect(isRoomPanel('casino')).toBe(false);
  });
});
