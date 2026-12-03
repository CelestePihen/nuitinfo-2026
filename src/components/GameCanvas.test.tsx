// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelDef } from '../lib/game/types.ts';
import { GameCanvas } from './GameCanvas.tsx';

const LEVEL: LevelDef = {
  id: 'mini',
  name: 'le mini niveau',
  timeLimitMs: 60_000,
  rows: ['######', '#PaBE#', '######'],
  doors: { a: { id: 'a', roomId: 'espace', effect: { type: 'invertControls', durationMs: 50 } } },
  sequences: [],
};

let frames: FrameRequestCallback[] = [];
let clock = 0;

function step(ms: number) {
  clock += ms;
  const pending = frames;
  frames = [];
  act(() => pending.forEach((callback) => callback(clock)));
}

describe('GameCanvas', () => {
  beforeEach(() => {
    frames = [];
    clock = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => clock);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      frames.push(callback),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillStyle: '',
      fillRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('ouvre une porte, tire au scanner et atteint la sortie', () => {
    const onEnd = vi.fn();
    const gamepad = { axes: [], buttons: [] };
    vi.stubGlobal('navigator', { ...navigator, getGamepads: () => [null, gamepad] });
    render(<GameCanvas level={LEVEL} onEnd={onEnd} />);
    const canvas = screen.getByLabelText(/Labyrinthe/);

    fireEvent.keyDown(canvas, { code: 'Space' });
    step(16);
    fireEvent.keyUp(canvas, { code: 'Space' });
    fireEvent.keyDown(canvas, { code: 'KeyF' });
    step(250);
    fireEvent.keyUp(canvas, { code: 'KeyF' });
    expect(screen.getByText(/Mur pulvérisé/)).toBeInTheDocument();

    fireEvent.keyDown(canvas, { code: 'Tab' });
    fireEvent.keyDown(canvas, { code: 'KeyW' });
    for (let i = 0; i < 40; i++) step(50);
    expect(onEnd).toHaveBeenCalledWith(expect.objectContaining({ status: 'won' }));
    expect(screen.getByText(/Sortie trouvée/)).toBeInTheDocument();
    fireEvent.blur(canvas);
  });

  it('ne fait rien sans contexte 2D', () => {
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    render(<GameCanvas level={LEVEL} />);
    expect(frames).toHaveLength(0);
  });
});
