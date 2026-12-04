// @vitest-environment jsdom
import {
  Mesh,
  type Fog,
  type MeshBasicMaterial,
  type MeshLambertMaterial,
  type PerspectiveCamera,
  type Scene,
} from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createGame } from '../game/game.ts';
import type { LevelDef } from '../game/types.ts';
import { NEUTRAL_INPUT } from './input.ts';
import { clearCell, parseLevel } from './map.ts';
import { DEFAULT_PALETTE, WALL_TEXTURES } from './renderer.ts';
import { createVrView, wallFaces } from './vrView.ts';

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

/** Headset standing slightly off the play area's center, looking straight ahead. */
function viewerFrame() {
  const matrix = new Float32Array(16);
  matrix[10] = 1;
  const head = {
    position: { x: 0.1, y: 1.6, z: 0.2 },
    orientation: { x: 0, y: 0, z: 0, w: 1 },
    matrix,
  };
  const getViewerPose = vi.fn().mockReturnValue({ transform: head });
  return { getViewerPose, frame: { getViewerPose } as unknown as XRFrame };
}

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
    const view = await createVrView(session, { map: state.map });
    const updatedState = { ...state, map: clearCell(state.map, 2, 1) };
    const hud = ['60 s', ''] as const;
    const update = vi.fn().mockReturnValue({ state, hud, fog: '#000000' });
    view.start(state, update);

    const loop = webgl.setAnimationLoop.mock.lastCall?.[0];
    const { getViewerPose, frame } = viewerFrame();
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
    update.mockReturnValue({ state: updatedState, hud, fog: '#000000' });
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
    await expect(
      createVrView(makeSession().session, { map: createGame(LEVEL, 0).map }),
    ).rejects.toThrow('XR unavailable');
    expect(webgl.dispose).toHaveBeenCalledOnce();
  });

  it('dresses the museum: textured walls, floor decals, glowing kiosks and facing sprites', async () => {
    const { session } = makeSession();
    const level = { ...LEVEL, rows: ['#####', '#P..#', '##1##'] };
    const state = createGame(level, 0);
    const art = Object.assign(document.createElement('canvas'), { width: 160, height: 80 });
    const stone = document.createElement('canvas');
    const images = new Map([['/art.svg', [art]]]);
    const view = await createVrView(session, {
      map: state.map,
      palette: { ...DEFAULT_PALETTE, kiosks: { '1': '#123456' } },
      images,
      objects: [{ x: 3.5, y: 1.5, src: '/art.svg', height: 0.8 }],
      decals: [{ x0: 1, y0: 1, x1: 2, y1: 2, color: '#ff0000' }],
      wallSkins: [],
    });
    const hud = ['Cosmos', 'Webb · Gâchette gauche pour examiner'] as const;
    view.start(state, () => ({ state, hud, fog: '#336699' }));
    const loop = webgl.setAnimationLoop.mock.lastCall?.[0];
    loop?.(0, viewerFrame().frame);

    const [scene] = webgl.render.mock.lastCall!;
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);
    const sprite = meshes.find(
      ({ material }) => (material as MeshBasicMaterial).map?.image === art,
    );
    expect(sprite?.visible).toBe(true);
    expect(sprite?.scale.x).toBeCloseTo(2 * sprite!.scale.y);
    // The player stands west of the sprite: it turns to face west.
    expect(sprite?.rotation.y).toBeCloseTo(-Math.PI / 2);
    const kiosk = meshes.find(
      ({ material }) => (material as MeshBasicMaterial).color?.getHexString() === '123456',
    );
    expect(kiosk).toBeDefined();
    expect(
      meshes.some(
        ({ renderOrder, material }) =>
          renderOrder === 1 && 'vertexColors' in material && material.vertexColors,
      ),
    ).toBe(true);
    expect((scene.fog as Fog).color.getHexString()).toBe('336699');

    // A wall texture arriving later is applied on the next frame.
    const wall = meshes.find(({ geometry }) => geometry.getAttribute('position').count === 6 * 7);
    const wallMaterial = wall?.material as MeshLambertMaterial | undefined;
    expect(wallMaterial?.map).toBeNull();
    images.set(WALL_TEXTURES.wall, [stone]);
    loop?.(16, viewerFrame().frame);
    expect(wallMaterial?.map?.image).toBe(stone);
    view.dispose();
  });
});

describe('wallFaces', () => {
  const { map } = parseLevel(['#####', '#P..#', '##1##']);

  it('keeps only the faces seen from a walkable cell, grouped by skin', () => {
    const faces = wallFaces(map, [{ x0: 1, y0: 1, x1: 1, y1: 1, sources: ['/skin.svg'] }]);
    const count = (key: string) => (faces.get(key)?.positions.length ?? 0) / 18;
    // Seen from (1, 1): north, south and west walls. The kiosk only faces (2, 1).
    expect(count('/skin.svg')).toBe(3);
    expect(count(WALL_TEXTURES.wall)).toBe(4);
    expect(count('kiosk:1')).toBe(1);
  });

  it('winds every face toward the viewer, reading left to right', () => {
    const faces = wallFaces(map, []);
    const [x0, , z0, x1, , z1] = faces.get('kiosk:1')?.positions ?? [];
    // Kiosk (2, 2) seen from the north: the viewer looks south, so +x is on their left.
    expect([x0, z0, x1, z1]).toEqual([3, 2, 2, 2]);
    expect(faces.get('kiosk:1')?.normals.slice(0, 3)).toEqual([0, 0, -1]);
  });
});
