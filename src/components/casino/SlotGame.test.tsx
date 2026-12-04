// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mascotBus } from '../../lib/mascot/bus.ts';
import { SlotGame } from './SlotGame.tsx';

describe('SlotGame', () => {
  it('décroche le jackpot 2046 et prévient Mnémo', async () => {
    const credit = vi.fn();
    const say = vi.fn();
    const easterEgg = vi.fn();
    const unsubscribe = mascotBus.subscribe(easterEgg);
    // rng 0.99: the last symbol, the 2046 star, on every reel.
    render(<SlotGame tokens={100} rng={() => 0.99} credit={credit} say={say} />);
    expect(screen.getByText('x20')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tirer le levier' }));
    expect(credit.mock.calls).toEqual([[-10], [200]]);
    expect(say).toHaveBeenLastCalledWith(
      '2046, 2046, 2046. Jackpot 2046 ! +190 jetons.',
      'win',
      190,
    );
    expect(easterEgg).toHaveBeenCalledWith(expect.objectContaining({ type: 'easterEgg' }));
    unsubscribe();
  });

  it('paie un brelan de salles et affiche les rouleaux', async () => {
    const credit = vi.fn();
    const say = vi.fn();
    render(<SlotGame tokens={10} rng={() => 0} credit={credit} say={say} />);
    await userEvent.click(screen.getByRole('button', { name: 'Tirer le levier' }));
    expect(credit).toHaveBeenLastCalledWith(80);
    expect(say).toHaveBeenLastCalledWith(expect.stringContaining('Trois identiques'), 'win', 70);
    expect(document.querySelectorAll('.slot__reel')[0]).toHaveTextContent('COS');
  });

  it('ne laisse pas jouer sans jetons', () => {
    render(<SlotGame tokens={0} rng={() => 0} credit={vi.fn()} say={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Tirer le levier' })).toBeDisabled();
  });
});
