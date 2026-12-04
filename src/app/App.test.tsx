// @vitest-environment jsdom
import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameCanvasProps } from '../components/GameCanvas.tsx';
import { createGame } from '../lib/game/game.ts';
import { RESERVES_LEVEL } from '../lib/game/levels.ts';
import { HALL_LEVEL } from '../lib/museum/hall.ts';
import { PITCH_STORAGE_KEY } from '../lib/pitch/pitch.ts';
import { renderAt } from '../test/render.tsx';
import { App } from './App.tsx';

let canvas: GameCanvasProps;
vi.mock('../components/GameCanvas.tsx', () => ({
  GameCanvas: (props: GameCanvasProps) => {
    canvas = props;
    return <div>{`Jeu : ${props.level.name}${props.paused ? ' en pause' : ''}`}</div>;
  },
}));

const skipPitch = () => localStorage.setItem(PITCH_STORAGE_KEY, '{"skip":true}');

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
  });

  describe.each([
    ['/accueil', 'Accueil'],
    ['/classement', 'Accueil'],
    ['/casino', 'Casino du Temps'],
    ['/dedale', 'Réserves'],
    ['/plan', 'Plan du musée'],
    ['/mentions-legales', 'Mentions légales'],
    ['/confidentialite', 'Confidentialité'],
    ['/salles', 'Rien ne va plus'],
    ['/salles/espace', 'Salle de l’Espace'],
  ])('adresse %s', (path, title) => {
    it('ouvre le bon panneau par-dessus le hall en pause', () => {
      renderAt(<App />, path);
      expect(screen.getByRole('dialog', { name: title })).toBeInTheDocument();
      expect(screen.getByText(`Jeu : ${HALL_LEVEL.name} en pause`)).toBeInTheDocument();
      expect(screen.getByText('Aller au musée')).toHaveAttribute('href', '#musee');
      expect(screen.getByRole('link', { name: 'Mentions légales' })).toBeInTheDocument();
    });
  });

  it('commence par le pitch, puis entre directement dans le hall', async () => {
    const user = userEvent.setup();
    renderAt(<App />);
    expect(screen.getByRole('button', { name: 'Lancer le pitch' })).toBeInTheDocument();
    expect(screen.queryByText(`Jeu : ${HALL_LEVEL.name}`)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Passer/ }));
    expect(screen.getByText(`Jeu : ${HALL_LEVEL.name}`)).toBeInTheDocument();
    expect(screen.getByText('Mnémo')).toBeInTheDocument();
  });

  it('ouvre les bornes, le plan et l’aide au clavier', async () => {
    skipPitch();
    const user = userEvent.setup();
    renderAt(<App />);
    act(() =>
      canvas.onZone?.({ id: 'casino', name: 'Casino du Temps', x0: 0, y0: 0, x1: 0, y1: 0 }),
    );
    expect(screen.getByText('Casino du Temps', { selector: '.hud__place' })).toBeInTheDocument();

    act(() => canvas.onKiosk?.('casino'));
    expect(screen.getByRole('dialog', { name: 'Casino du Temps' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Mise'), 'mh');
    expect(screen.getByRole('dialog', { name: 'Casino du Temps' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    act(() => canvas.onKiosk?.('inconnu'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    expect(screen.getByText('Se déplacer')).toBeInTheDocument();
    await user.keyboard('h');
    expect(screen.queryByText('Se déplacer')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Aide/ }));
    expect(screen.getByText('Se déplacer')).toBeInTheDocument();
    await user.keyboard('{Control>}m{/Control}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.keyboard('m');
    expect(screen.getByRole('dialog', { name: 'Plan du musée' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    await user.click(screen.getByRole('button', { name: /Plan/ }));
    expect(screen.getByRole('dialog', { name: 'Plan du musée' })).toBeInTheDocument();
    await user.keyboard('{Escape}{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('donne accès aux mêmes pièces depuis le plan et depuis le hall', async () => {
    skipPitch();
    const user = userEvent.setup();
    renderAt(<App />, '/plan');
    await user.click(screen.getByRole('link', { name: 'Salle de l’Espace' }));
    expect(
      screen.getByRole('heading', { name: 'Lancement du télescope James Webb' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Curiosity se pose sur Mars' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    act(() => canvas.onInspect?.('/salles/espace#2021-lancement-du-telescope-james-webb'));
    expect(
      screen.getByRole('heading', { name: 'Lancement du télescope James Webb' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Curiosity se pose sur Mars' }),
    ).not.toBeInTheDocument();
  });

  it('fait jouer une partie dans les réserves puis ramène au hall', async () => {
    skipPitch();
    const user = userEvent.setup();
    renderAt(<App />, '/dedale');
    await user.click(screen.getByRole('button', { name: 'Entrer' }));
    expect(screen.getByText(`Jeu : ${RESERVES_LEVEL.name}`)).toBeInTheDocument();
    expect(screen.getByText('Scanner un mur fissuré')).toBeInTheDocument();

    await user.keyboard('m');
    await user.click(screen.getByRole('link', { name: 'Réserves' }));
    expect(screen.getByText('Partie en cours. Le chrono est en pause.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reprendre' }));

    const won = { ...createGame(RESERVES_LEVEL, 0), status: 'won' as const, endedAt: 1000 };
    act(() => canvas.onEnd?.(won));
    expect(screen.getByText('Sortie trouvée.')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByText(`Jeu : ${HALL_LEVEL.name}`)).toBeInTheDocument();
    expect(canvas.spawn).toBeDefined();
  });

  it('rejoue le pitch depuis l’accueil', async () => {
    skipPitch();
    const user = userEvent.setup();
    renderAt(<App />, '/accueil');
    await user.click(screen.getByRole('button', { name: 'Revoir le pitch' }));
    expect(screen.getByRole('button', { name: 'Lancer le pitch' })).toBeInTheDocument();
  });

  it('transmet les touches tactiles au jeu', () => {
    skipPitch();
    renderAt(<App />);
    const forward = screen.getByRole('button', { name: 'Avancer' });
    fireEvent.pointerDown(forward);
    expect(canvas.virtualKeys?.has('KeyW')).toBe(true);
    fireEvent.contextMenu(forward);
    fireEvent.pointerUp(forward);
    expect(canvas.virtualKeys?.has('KeyW')).toBe(false);
  });
});
