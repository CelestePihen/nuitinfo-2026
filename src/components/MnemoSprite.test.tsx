// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MnemoSprite, pixelRuns } from './MnemoSprite.tsx';

describe('MnemoSprite', () => {
  it('regroupe les pixels identiques et ignore la transparence', () => {
    expect(pixelRuns(['aab.', '?'], { a: 'red', b: 'blue' })).toEqual([
      { x: 0, y: 0, width: 2, color: 'red' },
      { x: 2, y: 0, width: 1, color: 'blue' },
    ]);
  });

  it('dessine un sprite décoratif, masqué aux lecteurs d’écran', () => {
    const { container } = render(<MnemoSprite />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg?.querySelectorAll('rect').length).toBeGreaterThan(10);
  });
});
