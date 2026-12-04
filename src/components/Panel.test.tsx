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

  it('prend la couleur de la salle sur son cadre', () => {
    render(
      <Panel title="Cosmos" onClose={vi.fn()} accent="#8fa8ff">
        <p>œuvres</p>
      </Panel>,
    );
    expect(screen.getByRole('dialog', { name: 'Cosmos' })).toHaveStyle({
      '--panel-accent': '#8fa8ff',
    });
  });
});
