// @vitest-environment jsdom
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INVENTIONS } from '../../content/inventions.ts';
import { NEW_WALLET, walletStore } from '../../lib/casino/wallet.ts';
import { mascotBus } from '../../lib/mascot/bus.ts';
import { renderAt } from '../../test/render.tsx';
import { CasinoPage, TABLES } from './CasinoPage.tsx';

function stubFetch(status: number, body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status }))),
  );
}

const tokens = () => `${document.querySelector('.casino__tokens')?.textContent} jetons`;
const bubble = () => document.querySelector('.croupier__bubble')?.textContent ?? '';

/** The work on the table and the button that wins (or loses) on it. */
function answer(win: boolean): string {
  const title = screen.getByRole('heading', { level: 3 }).textContent;
  const card = INVENTIONS.find((invention) => invention.title === title);
  const future = card?.status === 'projection';
  return future === win ? 'Pas encore' : 'Déjà arrivé';
}

describe('CasinoPage', () => {
  beforeEach(() => {
    walletStore.set({ ...NEW_WALLET });
    localStorage.clear();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('présente la bourse, le croupier et les quatre tables', () => {
    renderAt(<CasinoPage seed={1} />);
    expect(tokens()).toBe('100 jetons');
    expect(bubble()).toContain('Bienvenue');
    const tables = screen.getByRole('navigation', { name: 'Tables de jeu' });
    expect(within(tables).getAllByRole('button')).toHaveLength(TABLES.length);
    expect(
      screen.getByRole('button', { name: /Réel ou futur/, pressed: true }),
    ).toBeInTheDocument();
    expect(screen.getByText(/aucun argent réel/)).toBeInTheDocument();
  });

  it('mise avec des jetons, achète le murmure du croupier et gagne une série', async () => {
    stubFetch(200, { text: 'Regarde bien la date…' });
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={1} />);
    await user.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(screen.getByRole('button', { name: 'Pas encore' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Ajouter 5 à la mise' }));
    await user.click(screen.getByRole('button', { name: 'Ajouter 1 à la mise' }));
    expect(screen.getByText('6', { selector: '.bet__amount' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Demander au croupier/ }));
    expect(await screen.findByText('Regarde bien la date…')).toBeInTheDocument();
    expect(tokens()).toBe('98 jetons');
    expect(screen.getByRole('button', { name: /Demander au croupier/ })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: answer(true) }));
    expect(bubble()).toMatch(/^Gagné, \+6 jetons\..*Le croupier (bluffait|disait vrai)/);
    expect(tokens()).toBe('104 jetons');
    expect(screen.getByText('Série 1 : gains x1,5')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: answer(false) }));
    expect(bubble()).toMatch(/^Perdu, -6 jetons/);
  });

  it('reste jouable quand l’IA est absente', async () => {
    stubFetch(503, {});
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={2} />);
    await user.click(screen.getByRole('button', { name: /Demander au croupier/ }));
    expect(await screen.findByText(/Entre nous… je miserais sur/)).toBeInTheDocument();
  });

  it('joue à plus tôt ou plus tard', async () => {
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={3} />);
    await user.click(screen.getByRole('button', { name: /Plus tôt ou plus tard/ }));
    expect(bubble()).toContain('plus ancienne');
    await user.click(screen.getByRole('button', { name: /^Plus tôt que \d{4}$/ }));
    expect(bubble()).toMatch(/^(Gagné|Perdu), .* date de \d{4}\.$/);
  });

  it('lance la roue du temps', async () => {
    const user = userEvent.setup();
    renderAt(<CasinoPage seed={4} />);
    await user.click(screen.getByRole('button', { name: /Roue du temps/ }));
    await user.click(screen.getByRole('button', { name: /^2026-2035/ }));
    expect(screen.getByRole('button', { name: /^2026-2035/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Lancer la roue sur 2026-2035' }));
    expect(bubble()).toMatch(/^20\d\d-20\d\d : « .+ » \(\d{4}\)\. (Gagné|Perdu)/);
    expect(['90 jetons', '130 jetons']).toContain(tokens());
  });

  it('félicite un gros gain à la machine à souvenirs', async () => {
    const user = userEvent.setup();
    const cheer = vi.fn();
    const unsubscribe = mascotBus.subscribe(cheer);
    renderAt(<CasinoPage seed={2} />);
    await user.click(screen.getByRole('button', { name: /Machine à souvenirs/ }));
    await user.click(screen.getByRole('button', { name: 'Tapis' }));
    await user.click(screen.getByRole('button', { name: 'Tirer le levier' }));
    expect(bubble()).toContain('Une paire. +50 jetons.');
    expect(tokens()).toBe('150 jetons');
    expect(cheer).toHaveBeenCalledWith({ type: 'success', message: '+50 jetons au casino.' });
    unsubscribe();
  });

  it('fait prêter des jetons par Mnémo en cas de faillite', async () => {
    const user = userEvent.setup();
    walletStore.set({ tokens: 0, loans: 0 });
    renderAt(<CasinoPage seed={5} />);
    expect(screen.getByText('Rien ne va plus.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Emprunter 50 jetons à Mnémo' }));
    expect(tokens()).toBe('50 jetons');
    expect(screen.getByText(/prêts de Mnémo : 1/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('musee2046.casino.v1') ?? '{}')).toEqual({
      tokens: 50,
      loans: 1,
    });
  });

  it('partage la bourse avec le reste du musée', () => {
    renderAt(<CasinoPage seed={6} />);
    act(() => walletStore.set({ tokens: 321, loans: 0 }));
    expect(tokens()).toBe('321 jetons');
  });
});
