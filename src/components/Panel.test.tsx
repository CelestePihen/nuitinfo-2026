// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Panel } from './Panel.tsx';

describe('Panel', () => {
  it('reçoit le focus sur son titre et se ferme', async () => {
    const onClose = vi.fn();
    render(
      <Panel title="Casino" onClose={onClose}>
        <p>contenu</p>
      </Panel>,
    );
    expect(screen.getByRole('dialog', { name: 'Casino' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Casino' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(onClose).toHaveBeenCalled();
  });
});
