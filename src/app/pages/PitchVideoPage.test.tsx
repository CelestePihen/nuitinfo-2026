// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';
import { renderAt } from '../../test/render.tsx';
import { PITCH_VIDEO_SRC, PitchVideoPage } from './PitchVideoPage.tsx';

it('diffuse la vidéo du pitch hébergée sur le site, avec ses contrôles', () => {
  const { container } = renderAt(<PitchVideoPage />);
  const video = container.querySelector('video');
  expect(video).toHaveAttribute('src', PITCH_VIDEO_SRC);
  expect(video).toHaveAttribute('controls');
  expect(PITCH_VIDEO_SRC.startsWith('/')).toBe(true);
  expect(screen.getByRole('link', { name: /version BD/ })).toHaveAttribute(
    'href',
    PANEL_PATHS.auditorium,
  );
});
