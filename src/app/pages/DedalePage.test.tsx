// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGame } from '../../lib/game/game.ts';
import { RESERVES_LEVEL } from '../../lib/game/levels.ts';
import { DedalePage, type DedalePageProps } from './DedalePage.tsx';

const won = {
  ...createGame(RESERVES_LEVEL, 0),
  status: 'won' as const,
  endedAt: 60_000,
  score: 100,
};

function setup(props: Partial<DedalePageProps>) {
  const handlers = { onStart: vi.fn(), onResume: vi.fn(), onLeave: vi.fn() };
  render(<DedalePage phase="idle" result={null} {...handlers} {...props} />);
  return handlers;
}

describe('DedalePage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('présente les règles et ouvre les réserves', async () => {
    const { onStart } = setup({});
    await userEvent.click(screen.getByRole('button', { name: 'Entrer' }));
    expect(onStart).toHaveBeenCalled();
  });

  it('met la partie en cours en pause', async () => {
    const { onResume, onLeave } = setup({ phase: 'playing' });
    await userEvent.click(screen.getByRole('button', { name: 'Reprendre' }));
    await userEvent.click(screen.getByRole('button', { name: 'Abandonner' }));
    expect(onResume).toHaveBeenCalled();
    expect(onLeave).toHaveBeenCalled();
  });

  it('enregistre le score après une victoire', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(new Response(JSON.stringify({ saved: true }), { status: 201 })),
    );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    const { onStart, onLeave } = setup({ phase: 'ended', result: won });
    expect(screen.getByText(/Score final : 220/)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Pseudo/), 'x');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(screen.getByText(/3 à 16 caractères/)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Pseudo/), 'yz');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Score enregistré.')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Rejouer' }));
    await user.click(screen.getByRole('button', { name: 'Retour au hall' }));
    expect(onStart).toHaveBeenCalled();
    expect(onLeave).toHaveBeenCalled();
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
    setup({ phase: 'ended', result: won });
    await user.type(screen.getByLabelText(/Pseudo/), 'Zoé');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Trop de requêtes')).toBeInTheDocument();
  });

  it('affiche une erreur générique si l’envoi échoue sans message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject('hors ligne')),
    );
    const user = userEvent.setup();
    setup({ phase: 'ended', result: won });
    await user.type(screen.getByLabelText(/Pseudo/), 'Zoé');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Envoi impossible.')).toBeInTheDocument();
  });

  it('propose de rejouer après une défaite, sans formulaire', () => {
    setup({ phase: 'ended', result: { ...won, status: 'lost' } });
    expect(screen.getByText('Temps écoulé.')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Pseudo/)).not.toBeInTheDocument();
  });
});
