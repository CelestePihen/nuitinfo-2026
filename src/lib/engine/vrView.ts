import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type Material,
  type Texture,
} from 'three';
import type { PlayerView } from '../game/game.ts';
import type { GameState } from '../game/types.ts';
import type { Billboard, SceneImages } from './billboards.ts';
import { wallSkinAt, type FloorDecal, type WallSkin } from './decor.ts';
import { NEUTRAL_INPUT, type InputState } from './input.ts';
import { getCell, type Cell, type GridMap, type Point } from './map.ts';
import { DEFAULT_PALETTE, doorTextureKey, WALL_TEXTURES, type Palette } from './renderer.ts';
import {
  headsetYaw,
  readVrInput,
  rigYaw,
  SNAP_ANGLE,
  trackedStep,
  VR_MOVE_SCALE,
} from './vrInput.ts';

const WALL_HEIGHT = 2.6;
/** Square wall tiles would stretch on tall walls: they are stacked twice instead. */
const WALL_TILES = 2;
/** Desktop sprites are sized for walls one cell high; this keeps works at a human scale. */
const BILLBOARD_SCALE = 1.35;
const DECAL_HEIGHT = 0.004;
const HUD_WIDTH = 768;
const HUD_HEIGHT = 192;

/** Everything the headset draws of a level, as the desktop renderer gets it. */
export interface VrWorld {
  readonly map: GridMap;
  readonly palette?: Palette | undefined;
  /** Images loaded for the desktop view (sprites, wall textures, labels), shared as they arrive. */
  readonly images?: SceneImages;
  readonly objects?: readonly Billboard[];
  readonly decals?: readonly FloorDecal[] | undefined;
  readonly wallSkins?: readonly WallSkin[];
}

/** What the shared run hands back to the headset for one frame. */
export interface VrFrame {
  readonly state: GameState;
  readonly hud: readonly [string, string];
  readonly fog: string;
}

type UpdateGame = (now: number, input: InputState, view: PlayerView, step: Point) => VrFrame;

/** Textures made from the scene images, applied as each image finishes loading. */
function createTextures(images: SceneImages) {
  const textures = new Map<string, Texture>();
  let pending: { key: string; apply: (image: HTMLCanvasElement) => void }[] = [];
  const textureOf = (key: string, image: HTMLCanvasElement, tiles: number) => {
    const id = `${key}|${tiles}`;
    let texture = textures.get(id);
    if (!texture) {
      texture = new CanvasTexture(image);
      texture.colorSpace = SRGBColorSpace;
      texture.wrapT = RepeatWrapping;
      texture.repeat.y = tiles;
      textures.set(id, texture);
    }
    return texture;
  };
  return {
    /** Runs `apply` once the image is loaded: now, or on a later frame. */
    when(key: string, tiles: number, apply: (texture: Texture, image: HTMLCanvasElement) => void) {
      pending.push({ key, apply: (image) => apply(textureOf(key, image, tiles), image) });
    },
    update() {
      if (!pending.length) return;
      pending = pending.filter(({ key, apply }) => {
        const image = images.get(key)?.[0];
        if (image) apply(image);
        return !image;
      });
    },
    dispose() {
      textures.forEach((texture) => texture.dispose());
    },
  };
}

type Textures = ReturnType<typeof createTextures>;

/** Lit material in a flat color until its texture is loaded. */
function texturedMaterial(
  textures: Textures,
  color: string,
  keys: readonly string[],
  tiles: number,
) {
  const material = new MeshLambertMaterial({ color });
  // Later keys win (a door's own labelled texture replaces the generic door).
  for (const key of keys) {
    textures.when(key, tiles, (texture) => {
      material.map = texture;
      material.color.set('#ffffff');
      material.needsUpdate = true;
    });
  }
  return material;
}

/** Cells that never change: their visible faces are merged by material. */
const isStatic = (cell: Cell) => cell.kind === 'wall' || cell.kind === 'kiosk';

/**
 * Face of a cell seen from its neighbor (dx, dy): bottom corners from the viewer's left to right,
 * as offsets in the cell, so every texture reads left to right like on the desktop.
 */
const SIDES = [
  { dx: 0, dy: -1, left: [1, 0], right: [0, 0], normal: [0, 0, -1] },
  { dx: 0, dy: 1, left: [0, 1], right: [1, 1], normal: [0, 0, 1] },
  { dx: -1, dy: 0, left: [0, 0], right: [0, 1], normal: [-1, 0, 0] },
  { dx: 1, dy: 0, left: [1, 1], right: [1, 0], normal: [1, 0, 0] },
] as const;

interface FaceBuffer {
  readonly positions: number[];
  readonly normals: number[];
  readonly uvs: number[];
}

function pushFace(
  buffer: FaceBuffer,
  [x0, z0]: readonly [number, number],
  [x1, z1]: readonly [number, number],
  normal: readonly number[],
) {
  const bottomLeft = [x0, 0, z0, 0, 0];
  const bottomRight = [x1, 0, z1, 1, 0];
  const topRight = [x1, WALL_HEIGHT, z1, 1, 1];
  const topLeft = [x0, WALL_HEIGHT, z0, 0, 1];
  for (const [x = 0, y = 0, z = 0, u = 0, v = 0] of [
    bottomLeft,
    bottomRight,
    topRight,
    bottomLeft,
    topRight,
    topLeft,
  ]) {
    buffer.positions.push(x, y, z);
    buffer.normals.push(...normal);
    buffer.uvs.push(u, v);
  }
}

function toGeometry({ positions, normals, uvs }: FaceBuffer) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  return geometry;
}

/** Faces of the fixed walls facing a walkable cell, grouped by material key. */
export function wallFaces(map: GridMap, skins: readonly WallSkin[]): Map<string, FaceBuffer> {
  const buffers = new Map<string, FaceBuffer>();
  map.cells.forEach((cell, index) => {
    if (!isStatic(cell)) return;
    const x = index % map.width;
    const y = Math.floor(index / map.width);
    for (const { dx, dy, left, right, normal } of SIDES) {
      if (isStatic(getCell(map, x + dx, y + dy))) continue;
      const key =
        cell.kind === 'kiosk'
          ? `kiosk:${cell.kioskId ?? ''}`
          : (wallSkinAt(skins, x + dx, y + dy) ?? WALL_TEXTURES.wall);
      let buffer = buffers.get(key);
      if (!buffer) {
        buffer = { positions: [], normals: [], uvs: [] };
        buffers.set(key, buffer);
      }
      pushFace(buffer, [x + left[0], y + left[1]], [x + right[0], y + right[1]], normal);
    }
  });
  return buffers;
}

/** All floor decals in one mesh, painted in order (later decals cover earlier ones). */
function createDecals(decals: readonly FloorDecal[]) {
  const positions: number[] = [];
  const colors: number[] = [];
  const material = new MeshLambertMaterial({ vertexColors: true, depthWrite: false });
  const color = new Color();
  for (const { x0, y0, x1, y1, color: hex } of decals) {
    color.set(hex);
    for (const [x, z] of [
      [x0, y0],
      [x0, y1],
      [x1, y1],
      [x0, y0],
      [x1, y1],
      [x1, y0],
    ] as const) {
      positions.push(x, DECAL_HEIGHT, z);
      colors.push(color.r, color.g, color.b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  // Drawn after the floor, which they do not hide from the depth buffer.
  mesh.renderOrder = 1;
  return mesh;
}

function createMaze(scene: Scene, world: VrWorld, palette: Palette, textures: Textures) {
  const { map, wallSkins = [], decals = [] } = world;
  const box = new BoxGeometry(1, WALL_HEIGHT, 1);
  const plane = new PlaneGeometry(1, 1);
  const materials: Material[] = [];
  const keep = <M extends Material>(material: M) => {
    materials.push(material);
    return material;
  };
  const geometries: BufferGeometry[] = [box, plane];
  const floor = keep(new MeshLambertMaterial({ color: palette.floor }));
  const ceiling = keep(new MeshLambertMaterial({ color: palette.ceiling ?? palette.skyTop }));
  const exit = keep(new MeshBasicMaterial({ color: palette.cells.exit }));
  const surfaces = [new Mesh(plane, floor), new Mesh(plane, ceiling)];
  surfaces.forEach((surface, index) => {
    surface.rotation.x = index === 0 ? -Math.PI / 2 : Math.PI / 2;
    surface.position.set(map.width / 2, index * WALL_HEIGHT, map.height / 2);
    surface.scale.set(map.width, map.height, 1);
    scene.add(surface);
  });
  if (decals.length) {
    const mesh = createDecals(decals);
    geometries.push(mesh.geometry);
    keep(mesh.material);
    scene.add(mesh);
  }
  for (const [key, buffer] of wallFaces(map, wallSkins)) {
    // Kiosks glow like on the desktop: unlit, in their own color.
    const kiosk = key.startsWith('kiosk:')
      ? new MeshBasicMaterial({
          color: palette.kiosks?.[key.slice('kiosk:'.length)] ?? palette.cells.kiosk,
        })
      : null;
    const material = keep(
      kiosk ?? texturedMaterial(textures, palette.cells.wall, [key], WALL_TILES),
    );
    const geometry = toGeometry(buffer);
    geometries.push(geometry);
    scene.add(new Mesh(geometry, material));
  }
  const breakable = keep(
    texturedMaterial(textures, palette.cells.breakable, [WALL_TEXTURES.breakable], WALL_TILES),
  );
  const meshByCell = map.cells.map((cell, index) => {
    const x = (index % map.width) + 0.5;
    const z = Math.floor(index / map.width) + 0.5;
    if (cell.kind === 'exit') {
      const marker = new Mesh(plane, exit);
      marker.rotation.x = -Math.PI / 2;
      marker.position.set(x, 0.006, z);
      marker.scale.setScalar(0.82);
      scene.add(marker);
      return marker;
    }
    if (cell.kind !== 'door' && cell.kind !== 'breakable') return null;
    const material =
      cell.kind === 'door'
        ? keep(
            texturedMaterial(
              textures,
              palette.cells.door,
              [WALL_TEXTURES.door, doorTextureKey(cell.doorId ?? '')],
              1,
            ),
          )
        : breakable;
    const wall = new Mesh(box, material);
    wall.position.set(x, WALL_HEIGHT / 2, z);
    scene.add(wall);
    return wall;
  });
  let visibleMap = map;
  return {
    update(nextMap: GridMap) {
      if (visibleMap === nextMap) return;
      visibleMap = nextMap;
      meshByCell.forEach((mesh, index) => {
        if (mesh) mesh.visible = nextMap.cells[index]?.kind !== 'empty';
      });
    },
    dispose() {
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
    },
  };
}

/** Works, desks, props and labels: upright sprites turning toward the visitor. */
function createBillboards(scene: Scene, objects: readonly Billboard[], textures: Textures) {
  const plane = new PlaneGeometry(1, 1);
  const materials = new Map<string, MeshBasicMaterial>();
  const sprites = objects.map((object) => {
    let material = materials.get(object.src);
    if (!material) {
      const shared = new MeshBasicMaterial({ alphaTest: 0.5 });
      textures.when(object.src, 1, (texture) => {
        shared.map = texture;
        shared.needsUpdate = true;
      });
      materials.set(object.src, shared);
      material = shared;
    }
    const mesh = new Mesh(plane, material);
    mesh.visible = false;
    mesh.position.set(object.x, 0, object.y);
    textures.when(object.src, 1, (_, image) => {
      const height = object.height * BILLBOARD_SCALE;
      mesh.scale.set((height * image.width) / image.height, height, 1);
      mesh.position.y = height / 2;
      mesh.visible = true;
    });
    scene.add(mesh);
    return mesh;
  });
  return {
    face(eye: Point) {
      for (const sprite of sprites) {
        sprite.rotation.y = Math.atan2(eye.x - sprite.position.x, eye.y - sprite.position.z);
      }
    },
    dispose() {
      plane.dispose();
      materials.forEach((material) => material.dispose());
    },
  };
}

function createHud(rig: Group) {
  const canvas = document.createElement('canvas');
  canvas.width = HUD_WIDTH;
  canvas.height = HUD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('VR HUD canvas unavailable');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({ map: texture, depthTest: false, depthWrite: false });
  const geometry = new PlaneGeometry(0.94, 0.235);
  const mesh = new Mesh(geometry, material);
  mesh.position.set(0, 0.43, -1.35);
  mesh.renderOrder = 2;
  const anchor = new Group();
  anchor.add(mesh);
  rig.add(anchor);
  let previousText = '';
  return {
    update(pose: XRRigidTransform, [title, detail]: readonly [string, string]) {
      const { position, orientation } = pose;
      anchor.position.set(position.x, position.y, position.z);
      anchor.quaternion.set(orientation.x, orientation.y, orientation.z, orientation.w);
      const text = `${title}\n${detail}`;
      if (text === previousText) return;
      previousText = text;
      ctx.fillStyle = '#17132b';
      ctx.fillRect(0, 0, HUD_WIDTH, HUD_HEIGHT);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(title, HUD_WIDTH / 2, 70, HUD_WIDTH - 48);
      ctx.font = '28px sans-serif';
      ctx.fillText(detail, HUD_WIDTH / 2, 136, HUD_WIDTH - 48);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
      material.dispose();
      geometry.dispose();
    },
  };
}

export async function createVrView(session: XRSession, world: VrWorld) {
  const palette = world.palette ?? DEFAULT_PALETTE;
  const scene = new Scene();
  const fog = new Fog(palette.skyTop, 2, 11);
  scene.fog = fog;
  scene.add(new HemisphereLight('#e2e8ff', '#807685', 1.8));
  const light = new DirectionalLight('#fff0dd', 1.5);
  light.position.set(-2, 5, 3);
  scene.add(light);
  const rig = new Group();
  const camera = new PerspectiveCamera(65, 1, 0.035, 32);
  rig.add(camera);
  scene.add(rig);

  const renderer = new WebGLRenderer({ antialias: true });
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local-floor');
  const textures = createTextures(world.images ?? new Map());
  const maze = createMaze(scene, world, palette, textures);
  const billboards = createBillboards(scene, world.objects ?? [], textures);
  let hud: ReturnType<typeof createHud> | undefined;
  try {
    hud = createHud(rig);
    await renderer.xr.setSession(session);
  } catch (error) {
    maze.dispose();
    billboards.dispose();
    textures.dispose();
    hud?.dispose();
    renderer.dispose();
    throw error;
  }

  const referenceSpace = renderer.xr.getReferenceSpace();
  let previousHead: DOMPointReadOnly | null = null;
  let lookOffset = 0;
  let turnHeld = false;
  let triggersReady = false;
  const resetTracking = () => {
    previousHead = null;
    triggersReady = false;
  };
  referenceSpace?.addEventListener('reset', resetTracking);
  session.addEventListener('visibilitychange', resetTracking);

  return {
    start(initial: GameState, update: UpdateGame) {
      let state = initial;
      renderer.setAnimationLoop((_time, frame) => {
        const pose = frame && referenceSpace && frame.getViewerPose(referenceSpace);
        if (!pose) {
          resetTracking();
          return;
        }
        const head = pose.transform;
        lookOffset = headsetYaw(head.matrix, lookOffset);
        const visible = session.visibilityState === 'visible';
        const sources = visible ? Array.from(session.inputSources) : [];
        const left = sources.find((source) => source.handedness === 'left')?.gamepad ?? null;
        const right = sources.find((source) => source.handedness === 'right')?.gamepad ?? null;
        const controls = readVrInput(left, right, turnHeld);
        turnHeld = controls.turnHeld;
        const { action, shoot } = controls.input;
        if (!action && !shoot) triggersReady = true;
        const input = visible
          ? {
              ...controls.input,
              turn: previousHead ? controls.input.turn : 0,
              action: triggersReady && action,
              shoot: triggersReady && shoot,
            }
          : NEUTRAL_INPUT;
        const step = trackedStep(previousHead, head.position, state.camera.angle);
        previousHead = visible ? head.position : null;
        const display = update(
          performance.now(),
          input,
          { lookOffset, turnStep: SNAP_ANGLE, moveScale: VR_MOVE_SCALE },
          visible ? step : { x: 0, y: 0 },
        );
        state = display.state;

        // Keep the tracked eye position inside the collision-resolved player position.
        const yaw = rigYaw(state.camera.angle);
        const cos = Math.cos(yaw);
        const sin = Math.sin(yaw);
        rig.rotation.y = yaw;
        rig.position.set(
          state.camera.x - (cos * head.position.x + sin * head.position.z),
          0,
          state.camera.y - (-sin * head.position.x + cos * head.position.z),
        );
        textures.update();
        maze.update(state.map);
        billboards.face(state.camera);
        fog.color.set(display.fog);
        hud.update(head, display.hud);
        renderer.render(scene, camera);
      });
    },
    dispose() {
      referenceSpace?.removeEventListener('reset', resetTracking);
      session.removeEventListener('visibilitychange', resetTracking);
      renderer.setAnimationLoop(null);
      maze.dispose();
      billboards.dispose();
      textures.dispose();
      hud.dispose();
      renderer.dispose();
    },
  };
}
