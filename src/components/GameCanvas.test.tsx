// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NEUTRAL_INPUT } from '../lib/engine/input.ts';
import { createVrView, type VrFrame } from '../lib/engine/vrView.ts';
import type { LevelDef } from '../lib/game/types.ts';
import { HALL_LEVEL } from '../lib/museum/hall.ts';
import { mascotBus } from '../lib/mascot/bus.ts';
import { GameCanvas, canvasWidthFor } from './GameCanvas.tsx';

vi.mock('../lib/engine/vrView.ts', () => ({ createVrView: vi.fn() }));

const LEVEL: LevelDef = {
  id: 'mini',
  name: 'Le mini niveau',
  timeLimitMs: 60_000,
  rows: ['######', '#PaBE#', '######'],
  doors: {
    a: { id: 'a', year: 2012, memory: 'Higgs', effect: { type: 'invertControls', durationMs: 50 } },
  },
  sequences: [],
};

const HALL: LevelDef = {
  id: 'mini-hall',
  name: 'Mini hall',
  timeLimitMs: Number.POSITIVE_INFINITY,
  rows: ['####', '#P1#', '####'],
  doors: {},
  sequences: [],
  kiosks: { '1': 'casino' },
  zones: [{ id: 'hall', name: 'Hall', x0: 0, y0: 0, x1: 3, y1: 2 }],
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
      fillText: vi.fn(),
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('redessine la scène uniquement lorsque la vue change', () => {
    render(<GameCanvas level={HALL} />);
    const canvas = screen.getByLabelText<HTMLCanvasElement>(/Mini hall/);
    const fill = vi.mocked(canvas.getContext('2d')!.fillRect);
    step(16);
    const first = fill.mock.calls.length;
    expect(first).toBeGreaterThan(0);
    step(200);
    expect(fill).toHaveBeenCalledTimes(first);
    fireEvent.keyDown(canvas, { code: 'ArrowRight' });
    step(16);
    expect(fill.mock.calls.length).toBeGreaterThan(first);
  });

  it('ouvre une porte, tire au scanner et atteint la sortie', () => {
    const onEnd = vi.fn();
    const easterEgg = vi.fn();
    const unsubscribe = mascotBus.subscribe(easterEgg);
    vi.stubGlobal('navigator', {
      ...navigator,
      getGamepads: () => [null, { axes: [], buttons: [] }],
    });
    render(<GameCanvas level={LEVEL} onEnd={onEnd} />);
    const canvas = screen.getByLabelText(/Le mini niveau/);
    expect(canvas).toHaveFocus();

    fireEvent.keyDown(canvas, { code: 'Space' });
    step(250);
    fireEvent.keyUp(canvas, { code: 'Space' });
    expect(screen.getByText('2012')).toBeInTheDocument();
    fireEvent.keyDown(canvas, { code: 'KeyF' });
    step(250);
    fireEvent.keyUp(canvas, { code: 'KeyF' });
    expect(screen.getByText(/Mur pulvérisé/)).toBeInTheDocument();
    expect(easterEgg).toHaveBeenCalledWith(expect.objectContaining({ type: 'easterEgg' }));

    fireEvent.keyDown(canvas, { code: 'Tab' });
    fireEvent.keyDown(canvas, { code: 'KeyW' });
    for (let i = 0; i < 40; i++) step(50);
    expect(onEnd).toHaveBeenCalledWith(expect.objectContaining({ status: 'won' }));
    expect(screen.getByText(/Sortie trouvée/)).toBeInTheDocument();
    expect(screen.getByText('2046')).toBeInTheDocument();
    fireEvent.blur(canvas);
    unsubscribe();
  });

  it('gèle le monde et le chrono pendant une pause', () => {
    const { rerender } = render(<GameCanvas level={LEVEL} paused />);
    step(16);
    step(5000);
    expect(screen.getByText('60 s')).toBeInTheDocument();
    rerender(<GameCanvas level={LEVEL} />);
    step(16);
    step(1000);
    expect(screen.getByText('59 s')).toBeInTheDocument();
  });

  it('active une borne, signale la zone et suit les touches tactiles', () => {
    const onKiosk = vi.fn();
    const onZone = vi.fn();
    const keys = new Set(['Space']);
    render(<GameCanvas level={HALL} onKiosk={onKiosk} onZone={onZone} virtualKeys={keys} />);
    step(16);
    expect(onKiosk).toHaveBeenCalledWith('casino');
    expect(onZone).toHaveBeenCalledWith(expect.objectContaining({ id: 'hall' }));
    expect(onZone).toHaveBeenCalledTimes(1);
    step(16);
    expect(onKiosk).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Temps')).not.toBeInTheDocument();
  });

  it('indique la pièce visée et ouvre sa fiche avec Espace', () => {
    const onInspect = vi.fn();
    const level: LevelDef = {
      ...HALL,
      rows: ['#####', '#P..#', '#####'],
      objects: [
        {
          x: 2.5,
          y: 1.5,
          height: 0.8,
          src: '/museum/objects/webb.svg',
          action: { label: 'Télescope', path: '/salles/cosmos#webb' },
        },
      ],
    };
    render(<GameCanvas level={level} onInspect={onInspect} />);
    step(16);
    expect(screen.getByText('Télescope · Espace pour examiner')).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText(/Mini hall/), { code: 'Space' });
    step(16);
    step(16);
    expect(onInspect).toHaveBeenCalledExactlyOnceWith('/salles/cosmos#webb');
  });

  it.each(['clavier', 'tactile'])('entre dans la galerie depuis le panneau au %s', (control) => {
    const keys = new Set<string>();
    const zone = vi.fn();
    render(
      <GameCanvas
        level={HALL_LEVEL}
        spawn={{ x: 5.2, y: 5.5, angle: -Math.PI / 2 }}
        virtualKeys={keys}
        onZone={zone}
      />,
    );
    step(16);
    expect(screen.getByText('Galeries · Espace pour entrer')).toBeInTheDocument();
    const canvas = screen.getByLabelText(/Hall en vue subjective/);
    if (control === 'clavier') {
      fireEvent.keyDown(canvas, { code: 'Space' });
      fireEvent.keyUp(canvas, { code: 'Space' });
    } else keys.add('Space');
    step(16);
    expect(zone).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'cosmos' }));
    expect(screen.queryByText('Galeries · Espace pour entrer')).not.toBeInTheDocument();
  });

  it('adapte sa largeur à la forme de l’écran', () => {
    const width = vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1000);
    const height = vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(500);
    render(<GameCanvas level={HALL} />);
    expect(screen.getByLabelText(/Mini hall/)).toHaveAttribute('width', '720');
    width.mockRestore();
    height.mockRestore();
  });

  it('ne fait rien sans contexte 2D', () => {
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    render(<GameCanvas level={LEVEL} />);
    expect(frames).toHaveLength(0);
    expect(screen.queryByRole('button', { name: 'Jouer en VR' })).not.toBeInTheDocument();
  });

  it('transmet la partie au casque puis continue la même partie à la sortie', async () => {
    const session = new EventTarget();
    const dispose = vi.fn();
    const start = vi.fn<Awaited<ReturnType<typeof createVrView>>['start']>();
    vi.mocked(createVrView).mockResolvedValue({ start, dispose });
    const requestSession = vi.fn().mockResolvedValue(session);
    vi.stubGlobal('navigator', {
      xr: { isSessionSupported: vi.fn().mockResolvedValue(true), requestSession },
    });
    vi.mocked(cancelAnimationFrame).mockImplementation(() => {
      frames = [];
    });
    const { unmount } = render(<GameCanvas level={LEVEL} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Jouer en VR' }));
    expect(requestSession).toHaveBeenCalledWith('immersive-vr', {
      requiredFeatures: ['local-floor'],
    });
    await waitFor(() => expect(start).toHaveBeenCalledOnce());
    expect(frames).toHaveLength(0);
    const [, update] = start.mock.calls[0]!;
    clock = 250;
    act(() => {
      const { state } = update(
        clock,
        { ...NEUTRAL_INPUT, action: true },
        { lookOffset: 0, turnStep: Math.PI / 6, moveScale: 0.5 },
        { x: 0.02, y: 0 },
      );
      expect(state.doorsOpened).toEqual(['a']);
      expect(state.camera.x).toBeCloseTo(1.52);
    });
    act(() => session.dispatchEvent(new Event('end')));
    expect(dispose).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Jouer en VR' })).toBeEnabled();

    fireEvent.keyDown(screen.getByLabelText(/Le mini niveau/), { code: 'KeyF' });
    step(300);
    expect(screen.getByText(/Mur pulvérisé/)).toBeInTheDocument();
    unmount();
  });

  it('fait visiter le musée au casque, visé du regard, et en sort pour lire une fiche', async () => {
    const end = vi.fn().mockResolvedValue(undefined);
    const session = Object.assign(new EventTarget(), { end });
    const start = vi.fn<Awaited<ReturnType<typeof createVrView>>['start']>();
    vi.mocked(createVrView).mockResolvedValue({ start, dispose: vi.fn() });
    vi.stubGlobal('navigator', {
      xr: {
        isSessionSupported: vi.fn().mockResolvedValue(true),
        requestSession: vi.fn().mockResolvedValue(session),
      },
    });
    const onInspect = vi.fn();
    const level: LevelDef = {
      ...HALL,
      rows: ['#####', '#...#', '#...#', '#P..#', '#####'],
      objects: [
        {
          x: 1.5,
          y: 2,
          height: 0.8,
          src: '/museum/objects/webb.svg',
          action: { label: 'Webb', path: '/salles/cosmos#webb' },
        },
      ],
    };
    const { rerender } = render(<GameCanvas level={level} onInspect={onInspect} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Visiter en VR' }));
    await waitFor(() => expect(start).toHaveBeenCalledOnce());
    expect(vi.mocked(createVrView).mock.lastCall?.[1]).toMatchObject({ objects: level.objects });

    // The body faces east, the headset looks north, at the work.
    const [, update] = start.mock.calls[0]!;
    const north = { lookOffset: -Math.PI / 2, turnStep: Math.PI / 6, moveScale: 0.5 };
    const still = { x: 0, y: 0 };
    let frame: VrFrame | undefined;
    act(() => {
      frame = update((clock += 16), NEUTRAL_INPUT, north, still);
    });
    expect(frame?.hud).toEqual(['Mini hall', 'Webb · Gâchette gauche pour examiner']);
    act(() => void update((clock += 16), { ...NEUTRAL_INPUT, action: true }, north, still));
    expect(onInspect).toHaveBeenCalledExactlyOnceWith('/salles/cosmos#webb');

    rerender(<GameCanvas level={level} onInspect={onInspect} paused />);
    act(() => {
      update((clock += 16), NEUTRAL_INPUT, north, still);
      update((clock += 16), NEUTRAL_INPUT, north, still);
    });
    expect(end).toHaveBeenCalledOnce();
  });

  it('permet de réessayer après un refus du navigateur', async () => {
    vi.stubGlobal('navigator', {
      xr: {
        isSessionSupported: vi.fn().mockResolvedValue(true),
        requestSession: vi.fn().mockRejectedValue(new Error('permission refused')),
      },
    });
    render(<GameCanvas level={LEVEL} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Jouer en VR' }));
    expect(await screen.findByText(/La VR n’a pas pu démarrer/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jouer en VR' })).toBeEnabled();
  });
});

describe('canvasWidthFor', () => {
  it('garde la hauteur et suit le ratio, dans des bornes raisonnables', () => {
    expect(canvasWidthFor(0, 0)).toBe(640);
    expect(canvasWidthFor(1600, 900)).toBe(640);
    expect(canvasWidthFor(400, 900)).toBe(240);
    expect(canvasWidthFor(9000, 500)).toBe(1280);
  });
});
