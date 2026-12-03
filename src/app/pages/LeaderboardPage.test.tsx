// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderAt } from '../../test/render.tsx';
import { LeaderboardPage } from './LeaderboardPage.tsx';

function mockFetch(status: number, body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status }))),
  );
}

describe('LeaderboardPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('affiche les scores', async () => {
    mockFetch(200, {
      scores: [{ pseudo: 'Zoé', score: 300, durationMs: 42_000, doors: 4, createdAt: 'x' }],
    });
    renderAt(<LeaderboardPage />);
    expect(await screen.findByRole('cell', { name: 'Zoé' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '42 s' })).toBeInTheDocument();
  });

  it('gère le classement vide et les erreurs', async () => {
    mockFetch(200, { scores: [] });
    const { unmount } = renderAt(<LeaderboardPage />);
    expect(await screen.findByText(/soyez le premier/)).toBeInTheDocument();
    unmount();
    mockFetch(500, {});
    renderAt(<LeaderboardPage />);
    expect(await screen.findByText(/indisponible/)).toBeInTheDocument();
  });
});
