// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TouchPad } from './TouchPad.tsx';

describe('TouchPad', () => {
  it('maintient une touche tant que le doigt reste appuyé', () => {
    const keys = new Set<string>();
    render(<TouchPad keys={keys} maze />);
    const scanner = screen.getByRole('button', { name: 'Scanner' });
    fireEvent.pointerDown(scanner);
    expect(keys.has('KeyF')).toBe(true);
    fireEvent.pointerLeave(scanner);
    expect(keys.has('KeyF')).toBe(false);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Tourner à gauche' }));
    fireEvent.pointerCancel(screen.getByRole('button', { name: 'Tourner à gauche' }));
    expect(keys.size).toBe(0);
  });

  it('cache le scanner hors des réserves', () => {
    render(<TouchPad keys={new Set()} maze={false} />);
    expect(screen.queryByRole('button', { name: 'Scanner' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Utiliser' })).toBeInTheDocument();
  });
});
