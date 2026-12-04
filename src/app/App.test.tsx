// @vitest-environment jsdom
import { act, fireEvent, screen, within } from '@testing-library/react';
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
    ['/casino', 'Grand Casino du Temps'],
    ['/auditorium', 'Auditorium'],
    ['/salles/cosmos', 'Cosmos'],
    ['/salles/agora', 'L’Agora'],
    ['/dedale', 'Réserves'],
    ['/visite', 'Réserves'],
    ['/plan', 'Plan du musée'],
    ['/mentions-legales', 'Mentions légales'],
    ['/confidentialite', 'Confidentialité'],
    ['/salles', 'Salle perdue'],
    ['/salle-perdue', 'Salle perdue'],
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
    expect(screen.getByRole('dialog', { name: 'Grand Casino du Temps' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Grand Casino du Temps' })).toHaveStyle({
      '--panel-accent': '#fffb96',
    });
    await user.click(screen.getByLabelText(/Bavardage/));
    await user.keyboard('mh');
    expect(screen.getByRole('dialog', { name: 'Grand Casino du Temps' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /jetons, ouvrir le casino$/ }));
    expect(screen.getByRole('dialog', { name: 'Grand Casino du Temps' })).toBeInTheDocument();
    await user.keyboard('{Escape}');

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
    await user.click(screen.getByRole('link', { name: /Cosmos/ }));
    expect(screen.getByRole('heading', { name: 'Télescope James Webb' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: "Image d'un trou noir" })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    act(() => canvas.onInspect?.('/salles/cosmos#2021-telescope-james-webb'));
    expect(screen.getByRole('heading', { name: 'Télescope James Webb' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: "Image d'un trou noir" })).not.toBeInTheDocument();
  });

  it('fait jouer une partie dans les réserves puis ramène au hall', async () => {
    skipPitch();
    const user = userEvent.setup();
    renderAt(<App />, '/dedale');
    expect(canvas.vrEnabled).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Entrer' }));
    expect(screen.getByText(`Jeu : ${RESERVES_LEVEL.name}`)).toBeInTheDocument();
    expect(canvas.vrEnabled).toBe(true);
    expect(screen.getByText('Scanner un mur fissuré')).toBeInTheDocument();

    await user.keyboard('m');
    await user.click(screen.getByRole('link', { name: /Réserves/ }));
    expect(screen.getByText('Partie en cours. Le chrono est en pause.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reprendre' }));

    const won = { ...createGame(RESERVES_LEVEL, 0), status: 'won' as const, endedAt: 1000 };
    act(() => canvas.onEnd?.(won));
    expect(screen.getByText('Sortie trouvée.')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByText(`Jeu : ${HALL_LEVEL.name}`)).toBeInTheDocument();
    expect(canvas.spawn).toBeDefined();
    expect(canvas.vrEnabled).toBe(false);
  });

  it('rejoue le pitch depuis l’accueil', async () => {
    skipPitch();
    const user = userEvent.setup();
    renderAt(<App />, '/accueil');
    await user.click(screen.getByRole('button', { name: 'Revoir le pitch' }));
    expect(screen.getByRole('button', { name: 'Lancer le pitch' })).toBeInTheDocument();
  });

  it('affiche des mentions légales complètes, crédits des musiques compris', () => {
    skipPitch();
    renderAt(<App />, '/mentions-legales');
    expect(screen.getByText(/Contabo GmbH/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'issues du dépôt GitHub' })).toBeInTheDocument();
    expect(screen.getByText(/Underwater Cavern/)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/COMPLÉTER/);
  });

  it('joue la musique hors du pitch, et mémorise le choix de la couper', async () => {
    const user = userEvent.setup();
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play');
    renderAt(<App />, '/');
    expect(screen.getByRole('button', { name: 'Lancer le pitch' })).toBeInTheDocument();
    expect(play).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /Passer/ }));
    expect(play).toHaveBeenCalled();
    expect(screen.getByText(/♪ .+, Purrple Cat/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Couper la musique' }));
    await user.click(screen.getByRole('button', { name: 'Couper les bruitages' }));
    expect(JSON.parse(localStorage.getItem('musee2046.sound.v1') ?? '{}')).toEqual({
      music: false,
      effects: false,
    });
    play.mockRestore();
  });

  it('salue Mnémo depuis l’accueil et lance la projection à l’auditorium', async () => {
    skipPitch();
    const user = userEvent.setup();
    localStorage.setItem('musee2046.mascot.v1', JSON.stringify({ enabled: false }));
    renderAt(<App />, '/accueil');
    expect(screen.getByText(/20e Nuit de l’Info : tu es ici/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Saluer Mnémo' }));
    expect(screen.getByText(/Me revoilà/)).toBeInTheDocument();

    await user.keyboard('m');
    await user.click(screen.getByRole('link', { name: 'L’Auditorium' }));
    expect(screen.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/4.0/deed.fr',
    );
    await user.click(screen.getByRole('button', { name: 'Lancer la projection' }));
    expect(screen.getByRole('button', { name: 'Lancer le pitch' })).toBeInTheDocument();
  });

  it('expose une salle de la galerie avec ses archives', () => {
    skipPitch();
    renderAt(<App />, '/salles/cosmos');
    const room = screen.getByRole('dialog', { name: 'Cosmos' });
    expect(within(room).getByRole('heading', { name: 'Télescope Kepler' })).toBeInTheDocument();
    expect(within(room).getAllByText('souvenir du futur').length).toBeGreaterThan(0);
    expect(within(room).getByRole('heading', { name: /Archives/ })).toBeInTheDocument();
    expect(within(room).getByText(/12e édition/)).toBeInTheDocument();
  });

  it('ouvre la salle perdue par la porte effacée du plan', async () => {
    skipPitch();
    const user = userEvent.setup();
    renderAt(<App />, '/plan');
    const plan = screen.getByRole('dialog', { name: 'Plan du musée' });
    expect(within(plan).getByRole('link', { name: 'Hall du Voyageur' })).toHaveAttribute(
      'href',
      '/accueil',
    );
    expect(within(plan).getByRole('link', { name: 'Le Vivant' })).toHaveAttribute(
      'href',
      '/salles/vivant',
    );
    await user.click(screen.getByRole('link', { name: /porte effacée/ }));
    const lost = screen.getByRole('dialog', { name: 'Salle perdue' });
    expect(within(lost).getByText('Souvenir effacé, faites vos jeux.')).toBeInTheDocument();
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
