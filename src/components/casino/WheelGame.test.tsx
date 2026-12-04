// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPIN_MS, revealDelay } from './useReveal.ts';
import { WheelGame } from './WheelGame.tsx';

/** The visitor accepts animations: the wheel really spins before the result. */
function allowMotion() {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
}

describe('WheelGame', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('attend la fin de la rotation pour payer et annoncer', () => {
    allowMotion();
    vi.useFakeTimers();
    const credit = vi.fn();
    const say = vi.fn();
    // rng 0: the wheel stops on the first decade (2006-2015), which is "hier".
    render(<WheelGame tokens={100} rng={() => 0} credit={credit} say={say} />);
    act(() => screen.getByRole('button', { name: /Lancer la roue/ }).click());
    expect(credit).toHaveBeenCalledWith(-10);
    expect(say).toHaveBeenLastCalledWith(expect.stringContaining('rien ne va plus'), 'think');
    expect(screen.getByRole('button', { name: /Lancer la roue/ })).toBeDisabled();
    expect(document.querySelector('.wheel__disc')).toHaveStyle({ transform: 'rotate(1755deg)' });

    act(() => vi.advanceTimersByTime(SPIN_MS));
    expect(credit).toHaveBeenLastCalledWith(20);
    expect(say).toHaveBeenLastCalledWith(
      expect.stringMatching(/^2006-2015 .* Gagné, \+10 jetons/),
      'win',
      10,
    );
  });

  it('paie tout de suite si la fenêtre se ferme pendant la rotation', () => {
    allowMotion();
    vi.useFakeTimers();
    const credit = vi.fn();
    const { unmount } = render(
      <WheelGame tokens={100} rng={() => 0.99} credit={credit} say={vi.fn()} />,
    );
    act(() => screen.getByRole('button', { name: /Lancer la roue/ }).click());
    unmount();
    // rng 0.99: last decade (2036-2046), the "hier" bet is lost: nothing comes back.
    expect(credit).toHaveBeenLastCalledWith(0);
  });

  it('ne fait pas attendre sans animation', () => {
    expect(revealDelay()).toBe(0);
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(revealDelay()).toBe(0);
    allowMotion();
    expect(revealDelay()).toBe(SPIN_MS);
  });
});
