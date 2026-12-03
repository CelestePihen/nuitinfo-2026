// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Leaderboard } from './Leaderboard.tsx';

function mockFetch(status: number, body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status }))),
  );
}

describe('Leaderboard', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('affiche les scores', async () => {
    mockFetch(200, {
      scores: [{ pseudo: 'Zoé', score: 300, durationMs: 42_000, doors: 4, createdAt: 'x' }],
    });
    render(<Leaderboard />);
    expect(screen.getByText(/Chargement/)).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Zoé' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '42 s' })).toBeInTheDocument();
  });

  it('gère le classement vide et les erreurs', async () => {
    mockFetch(200, { scores: [] });
    const { unmount } = render(<Leaderboard />);
    expect(await screen.findByText(/première place est libre/)).toBeInTheDocument();
    unmount();
    mockFetch(500, {});
    render(<Leaderboard />);
    expect(await screen.findByText(/indisponible/)).toBeInTheDocument();
  });
});
