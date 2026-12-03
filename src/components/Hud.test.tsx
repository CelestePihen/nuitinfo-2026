// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CONTROLS } from './Controls.tsx';
import { Hud } from './Hud.tsx';

describe('Hud', () => {
  it('affiche le lieu, les commandes utiles et ouvre le plan', async () => {
    const onToggleHelp = vi.fn();
    const onOpenPlan = vi.fn();
    render(
      <Hud
        place="Hall"
        maze={false}
        showHelp
        onToggleHelp={onToggleHelp}
        onOpenPlan={onOpenPlan}
      />,
    );
    expect(screen.getByText('Hall')).toBeInTheDocument();
    expect(screen.getAllByRole('definition')).toHaveLength(
      CONTROLS.filter((control) => !control.mazeOnly).length,
    );
    expect(screen.getByRole('button', { name: /Aide/ })).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('button', { name: /Aide/ }));
    await userEvent.click(screen.getByRole('button', { name: /Plan/ }));
    expect(onToggleHelp).toHaveBeenCalled();
    expect(onOpenPlan).toHaveBeenCalled();
  });

  it('masque l’aide à la demande', () => {
    render(
      <Hud place="Réserves" maze showHelp={false} onToggleHelp={vi.fn()} onOpenPlan={vi.fn()} />,
    );
    expect(screen.queryByText('Se déplacer')).not.toBeInTheDocument();
  });
});
