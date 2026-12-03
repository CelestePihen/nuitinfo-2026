// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderAt } from '../../test/render.tsx';
import { CasinoPage } from './CasinoPage.tsx';

describe('CasinoPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('joue une manche avec indice du croupier', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ text: 'Regardez la date…' }), { status: 200 }),
        ),
      ),
    );
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={1} />);
    expect(screen.getByText(/Jetons/)).toHaveTextContent('100');
    await user.click(screen.getByRole('button', { name: 'Indice du croupier' }));
    expect(await screen.findByText('Regardez la date…')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Déjà accompli' }));
    expect(screen.getByText(/(Gagné|Perdu)/)).toBeInTheDocument();
  });

  it('reste jouable si l’IA est indisponible et bloque les mises invalides', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{}', { status: 503 }))),
    );
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={2} />);
    await user.click(screen.getByRole('button', { name: 'Le croupier bluffe ?' }));
    expect(await screen.findByText(/en pause/)).toBeInTheDocument();
    const bet = screen.getByLabelText('Mise');
    await user.clear(bet);
    await user.type(bet, '500');
    expect(screen.getByRole('button', { name: 'Souvenir du futur' })).toBeDisabled();
  });
});
