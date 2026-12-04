// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mascotBus } from '../lib/mascot/bus.ts';
import { STORAGE_KEY } from '../lib/mascot/preferences.ts';
import { IDLE_DELAY_MS, Mascot } from './Mascot.tsx';

describe('Mascot', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it('présente le lieu où arrive le visiteur', () => {
    render(<Mascot />);
    expect(screen.getByText('Je reste discret.')).toBeInTheDocument();
    act(() => mascotBus.emit({ type: 'place', place: 'casino' }));
    expect(screen.getByText(/Réel ou futur/)).toBeInTheDocument();
  });

  it('se réduit, se coupe et se rappelle, en mémorisant le choix', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Mascot />);
    await user.click(screen.getByRole('button', { name: 'Réduire' }));
    expect(screen.getByRole('button', { name: 'Déplier' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await user.click(screen.getByRole('button', { name: 'Couper Mnémo' }));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({ enabled: false });
    unmount();

    render(<Mascot />);
    await user.click(screen.getByRole('button', { name: 'Rappeler Mnémo' }));
    expect(screen.getByLabelText(/Bavardage/)).toBeInTheDocument();
  });

  it('revient quand on le salue depuis l’accueil, même coupé', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled: false, minimized: true }));
    render(<Mascot />);
    expect(screen.getByRole('button', { name: /Rappeler Mnémo/ })).toBeInTheDocument();
    act(() => mascotBus.emit({ type: 'summon' }));
    expect(screen.getByText(/Me revoilà/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({
      enabled: true,
      minimized: false,
    });
  });

  it('règle le bavardage et le mode trombone', async () => {
    const user = userEvent.setup();
    render(<Mascot />);
    fireEvent.change(screen.getByLabelText(/Bavardage/), { target: { value: '2' } });
    expect(screen.getByText(/Bavardage : bavard/)).toBeInTheDocument();
    await user.click(screen.getByLabelText(/trombone/));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({
      verbosity: 2,
      clippyMode: true,
    });
  });

  it('réagit aux erreurs et à l’inactivité', () => {
    vi.useFakeTimers();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ verbosity: 2 }));
    render(<Mascot />);
    act(() => mascotBus.emit({ type: 'error', message: 'pseudo invalide' }));
    expect(screen.getByText(/pseudo invalide/)).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown'));
      vi.advanceTimersByTime(IDLE_DELAY_MS);
    });
    expect(screen.getByText(/Toujours là/)).toBeInTheDocument();
  });
});
