// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { clearCell, parseLevel } from '../lib/engine/map.ts';
import { MiniMap } from './MiniMap.tsx';

it('situe le joueur et les pièces sur le plan, nord en haut', () => {
  const { map, start } = parseLevel(['#####', '#P.a#', '#####']);
  const objects = [{ ...start, src: 'piece.svg', height: 1 }];
  const { rerender } = render(
    <MiniMap map={map} camera={{ ...start, angle: 0 }} objects={objects} />,
  );
  const svg = screen.getByRole('img', { name: /Mini-carte/ });
  expect(svg).toHaveAttribute('viewBox', '-0.5 -0.5 6 4');
  expect(svg.querySelector('circle')).toHaveAttribute('cx', '1.5');
  expect(svg.querySelector('.mini-map__player')).toHaveAttribute(
    'transform',
    'translate(1.5 1.5) rotate(0)',
  );
  const floor = svg.querySelector('g path');
  expect(floor?.getAttribute('d')).not.toContain('M3 1');
  rerender(<MiniMap map={clearCell(map, 3, 1)} camera={{ x: 2.5, y: 1.5, angle: Math.PI / 2 }} />);
  expect(floor?.getAttribute('d')).toContain('M3 1');
  expect(svg.querySelector('.mini-map__player')).toHaveAttribute(
    'transform',
    'translate(2.5 1.5) rotate(90)',
  );
});

it('colore les salles sur le plan', () => {
  const { map, start } = parseLevel(['#####', '#P..#', '#####']);
  render(
    <MiniMap
      map={map}
      camera={{ ...start, angle: 0 }}
      regions={[{ x0: 2, y0: 1, x1: 3, y1: 1, color: '#8fa8ff' }]}
    />,
  );
  const region = document.querySelector('.mini-map__region');
  expect(region).toHaveAttribute('fill', '#8fa8ff');
  expect(region).toHaveAttribute('width', '2');
});
