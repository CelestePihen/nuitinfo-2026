// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { INVENTIONS } from '../../content/inventions.ts';
import { renderAt } from '../../test/render.tsx';
import { CasinoPage } from './CasinoPage.tsx';

function stubFetch(status: number, body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status }))),
  );
}

/** The answer that loses on the card currently on the table. */
function wrongGuess(): 'Passé' | 'Futur' {
  const title = screen.getByRole('heading', { level: 3 }).textContent;
  const card = INVENTIONS.find((invention) => invention.title === title);
  return card?.status === 'projection' ? 'Passé' : 'Futur';
}

describe('CasinoPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('joue une manche avec indice du croupier', async () => {
    stubFetch(200, { text: 'Regarde la date…' });
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={1} />);
    expect(screen.getByText('Jetons').nextElementSibling).toHaveTextContent('100');
    expect(screen.getByText(/aucun argent réel/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Indice' }));
    expect(await screen.findByText('Regarde la date…')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Passé' }));
    expect(screen.getByText(/(Gagné|Perdu), /)).toBeInTheDocument();
  });

  it('reste jouable si l’IA est indisponible et bloque les mises invalides', async () => {
    stubFetch(503, {});
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={2} />);
    await user.click(screen.getByRole('button', { name: 'Bluff' }));
    expect(await screen.findByText(/Croupier absent/)).toBeInTheDocument();
    const bet = screen.getByLabelText('Mise');
    await user.clear(bet);
    await user.type(bet, '500');
    expect(screen.getByRole('button', { name: 'Futur' })).toBeDisabled();
  });

  it('propose de rejouer après la faillite', async () => {
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={3} />);
    const bet = screen.getByLabelText('Mise');
    await user.clear(bet);
    await user.type(bet, '100');
    await user.click(screen.getByRole('button', { name: wrongGuess() }));
    expect(screen.getByText(/Rien ne va plus/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Rejouer' }));
    expect(screen.getByText('Jetons').nextElementSibling).toHaveTextContent('100');
  });
});
