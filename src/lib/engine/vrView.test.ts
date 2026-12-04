// @vitest-environment jsdom
import type { PerspectiveCamera, Scene } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createGame } from '../game/game.ts';
import type { LevelDef } from '../game/types.ts';
import { NEUTRAL_INPUT } from './input.ts';
import { clearCell } from './map.ts';
import { createVrView } from './vrView.ts';

const webgl = vi.hoisted(() => ({
  xr: {
    enabled: false,
    setReferenceSpaceType: vi.fn(),
    setSession: vi.fn(),
    getReferenceSpace: vi.fn(),
  },
  setAnimationLoop: vi.fn<(loop: ((time: number, frame: XRFrame) => void) | null) => void>(),
  render: vi.fn<(scene: Scene, camera: PerspectiveCamera) => void>(),
  dispose: vi.fn(),
}));

function FakeWebGLRenderer() {
  return webgl;
}

vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: FakeWebGLRenderer,
}));

const LEVEL: LevelDef = {
  id: 'vr',
  name: 'dédale',
  rows: ['#####', '#PaE#', '#####'],
  doors: {},
  sequences: [],
  timeLimitMs: 60_000,
};

function makeSession() {
  const left = {
    handedness: 'left',
    gamepad: { axes: [0, 0, 0, 0], buttons: [{ pressed: true }] },
  };
  const session = Object.assign(new EventTarget(), {
    inputSources: [left],
    visibilityState: 'visible',
  }) as unknown as XRSession;
  return { left, session };
}

describe('immersive renderer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    webgl.xr.setSession.mockResolvedValue(undefined);
    webgl.xr.getReferenceSpace.mockReturnValue(new EventTarget());
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect: vi.fn(),
      fillText: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
  });

  it('renders the tracked maze, updates opened doors and releases the renderer', async () => {
    const { left, session } = makeSession();
    const state = createGame(LEVEL, 0);
    const view = await createVrView(session, state.map);
    const updatedState = { ...state, map: clearCell(state.map, 2, 1) };
    const update = vi.fn().mockReturnValue({ state, remaining: 60 });
    view.start(state, update);

    const loop = webgl.setAnimationLoop.mock.lastCall?.[0];
    const matrix = new Float32Array(16);
    matrix[10] = 1;
    const head = {
      position: { x: 0.1, y: 1.6, z: 0.2 },
      orientation: { x: 0, y: 0, z: 0, w: 1 },
      matrix,
    };
    const getViewerPose = vi.fn().mockReturnValue({ transform: head });
    const frame = { getViewerPose } as unknown as XRFrame;
    loop?.(0, frame);
    expect(update.mock.lastCall?.[1]).toEqual(NEUTRAL_INPUT);
    expect(webgl.xr.setReferenceSpaceType).toHaveBeenCalledWith('local-floor');
    expect(webgl.xr.setSession).toHaveBeenCalledWith(session);

    const [scene, camera] = webgl.render.mock.lastCall!;
    expect(camera.parent?.position.x).toBeCloseTo(1.7);
    const door = scene.children.find(
      (child) => child.position.x === 2.5 && child.position.y === 1.3 && child.position.z === 1.5,
    );
    expect(door?.visible).toBe(true);

    left.gamepad.buttons[0]!.pressed = false;
    loop?.(16, frame);
    left.gamepad.buttons[0]!.pressed = true;
    update.mockReturnValue({ state: updatedState, remaining: 59 });
    loop?.(32, frame);
    expect(update.mock.lastCall?.[1]).toMatchObject({ action: true });
    expect(door?.visible).toBe(false);

    getViewerPose.mockReturnValue(null);
    loop?.(48, frame);
    expect(update).toHaveBeenCalledTimes(3);
    view.dispose();
    expect(webgl.setAnimationLoop).toHaveBeenLastCalledWith(null);
    expect(webgl.dispose).toHaveBeenCalledOnce();
  });

  it('disposes WebGL when the immersive binding fails', async () => {
    webgl.xr.setSession.mockRejectedValue(new Error('XR unavailable'));
    await expect(createVrView(makeSession().session, createGame(LEVEL, 0).map)).rejects.toThrow(
      'XR unavailable',
    );
    expect(webgl.dispose).toHaveBeenCalledOnce();
  });
});
