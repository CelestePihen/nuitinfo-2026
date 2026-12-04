// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BetPicker, ChipStack } from './Chips.tsx';
import { Croupier } from './Croupier.tsx';

describe('jetons du casino', () => {
  it('dessine la bourse en piles décoratives', () => {
    render(<ChipStack tokens={131} />);
    expect(document.querySelector('.chip-stack')).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelectorAll('.chip-pile')).toHaveLength(4);
    expect(document.querySelectorAll('.chip--5')).toHaveLength(1);
  });

  it('compose une mise au clic, sans dépasser la bourse', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<BetPicker bet={10} tokens={30} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter 25 à la mise' }));
    expect(onChange).toHaveBeenLastCalledWith(30);
    await userEvent.click(screen.getByRole('button', { name: 'Tapis' }));
    expect(onChange).toHaveBeenLastCalledWith(30);
    await userEvent.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(onChange).toHaveBeenLastCalledWith(0);
    rerender(<BetPicker bet={30} tokens={30} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Ajouter 1 à la mise' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Tapis' })).toBeDisabled();
  });

  it('fait parler le croupier, avec son humeur', () => {
    render(<Croupier message="Faites vos jeux." mood="win" />);
    expect(screen.getByText('Faites vos jeux.')).toBeInTheDocument();
    expect(document.querySelector('.croupier')).toHaveClass('croupier--win');
    expect(document.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
