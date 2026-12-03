// @vitest-environment jsdom
import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mascotBus } from '../lib/mascot/bus.ts';
import { STORAGE_KEY } from '../lib/mascot/preferences.ts';
import { renderAt } from '../test/render.tsx';
import { IDLE_DELAY_MS, Mascot } from './Mascot.tsx';

describe('Mascot', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it('présente la page courante', () => {
    renderAt(<Mascot />, '/casino');
    expect(screen.getByText(/Vrai ou Futur/)).toBeInTheDocument();
  });

  it('se réduit, se coupe et se rappelle, en mémorisant le choix', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt(<Mascot />);
    await user.click(screen.getByRole('button', { name: 'Réduire' }));
    expect(screen.getByRole('button', { name: 'Déplier' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await user.click(screen.getByRole('button', { name: 'Couper Mnémo' }));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({ enabled: false });
    unmount();

    renderAt(<Mascot />);
    await user.click(screen.getByRole('button', { name: 'Rappeler Mnémo' }));
    expect(screen.getByLabelText(/Bavardage/)).toBeInTheDocument();
  });

  it('règle le bavardage et le mode Clippy', async () => {
    const user = userEvent.setup();
    renderAt(<Mascot />);
    fireEvent.change(screen.getByLabelText(/Bavardage/), { target: { value: '2' } });
    expect(screen.getByText(/Bavardage : bavarde/)).toBeInTheDocument();
    await user.click(screen.getByLabelText(/trombone/));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({
      verbosity: 2,
      clippyMode: true,
    });
  });

  it('réagit aux erreurs et à l’inactivité', () => {
    vi.useFakeTimers();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ verbosity: 2 }));
    renderAt(<Mascot />, '/page-sans-message');
    act(() => mascotBus.emit({ type: 'error', message: 'pseudo invalide' }));
    expect(screen.getByText(/pseudo invalide/)).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown'));
      vi.advanceTimersByTime(IDLE_DELAY_MS);
    });
    expect(screen.getByText(/toujours là/)).toBeInTheDocument();
  });
});
