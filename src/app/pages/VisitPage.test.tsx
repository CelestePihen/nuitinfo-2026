// @vitest-environment jsdom
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GameCanvasProps } from '../../components/GameCanvas.tsx';
import { createGame } from '../../lib/game/game.ts';
import { RESERVES_LEVEL } from '../../lib/game/levels.ts';
import { renderAt } from '../../test/render.tsx';
import { VisitPage } from './VisitPage.tsx';

let finish: GameCanvasProps['onEnd'];
vi.mock('../../components/GameCanvas.tsx', () => ({
  GameCanvas: (props: GameCanvasProps) => {
    finish = props.onEnd;
    return <div>jeu</div>;
  },
}));

const won = {
  ...createGame(RESERVES_LEVEL, 0),
  status: 'won' as const,
  endedAt: 60_000,
  score: 100,
};

describe('VisitPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('enregistre le score après une victoire', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(new Response(JSON.stringify({ saved: true }), { status: 201 })),
    );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderAt(<VisitPage />);
    act(() => finish?.(won));
    expect(screen.getByText(/Score final : 220/)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Pseudo/), 'x');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(screen.getByText(/3 à 16 caractères/)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Pseudo/), 'yz');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Score enregistré !')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Rejouer' }));
    expect(screen.queryByText(/Score final/)).not.toBeInTheDocument();
  });

  it('affiche l’erreur du serveur', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ error: 'Trop de requêtes' }), { status: 429 }),
        ),
      ),
    );
    const user = userEvent.setup();
    renderAt(<VisitPage />);
    act(() => finish?.(won));
    await user.type(screen.getByLabelText(/Pseudo/), 'Zoé');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Trop de requêtes')).toBeInTheDocument();
  });

  it('propose de rejouer après une défaite, sans formulaire', () => {
    renderAt(<VisitPage />);
    act(() => finish?.({ ...won, status: 'lost' }));
    expect(screen.getByText('Partie terminée')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Pseudo/)).not.toBeInTheDocument();
  });
});
