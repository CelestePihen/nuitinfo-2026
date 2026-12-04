// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ROOMS } from '../../content/rooms.ts';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';
import { renderAt } from '../../test/render.tsx';
import { PlanPage } from './PlanPage.tsx';

it('relie le plan accessible aux cinq salles sans devoir utiliser le canvas', () => {
  renderAt(<PlanPage />);
  for (const room of ROOMS) {
    expect(screen.getByRole('link', { name: room.name })).toHaveAttribute(
      'href',
      PANEL_PATHS[room.id],
    );
  }
});
