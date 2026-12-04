// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BANNER_MS } from '../lib/museum/banners.ts';
import { ZoneBanner } from './ZoneBanner.tsx';

afterEach(() => vi.useRealTimers());

it('affiche le nom de la salle puis le retire', () => {
  vi.useFakeTimers();
  const { container } = render(<ZoneBanner zoneId="planete" />);
  expect(screen.getByText('Planète')).toBeInTheDocument();
  expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  act(() => vi.advanceTimersByTime(BANNER_MS));
  expect(screen.queryByText('Planète')).toBeNull();
});

it('n’affiche rien dans un couloir', () => {
  const { container } = render(<ZoneBanner zoneId="galerie" />);
  expect(container).toBeEmptyDOMElement();
});
