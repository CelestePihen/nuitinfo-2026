import {
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import type { PlayerView } from '../game/game.ts';
import type { GameState } from '../game/types.ts';
import { NEUTRAL_INPUT, type InputState } from './input.ts';
import type { GridMap, Point } from './map.ts';
import { DEFAULT_PALETTE, type Palette } from './renderer.ts';
import {
  headsetYaw,
  readVrInput,
  rigYaw,
  SNAP_ANGLE,
  trackedStep,
  VR_MOVE_SCALE,
} from './vrInput.ts';

const WALL_HEIGHT = 2.6;
const HUD_WIDTH = 768;
const HUD_HEIGHT = 192;

function createMaze(scene: Scene, map: GridMap, palette: Palette) {
  const box = new BoxGeometry(1, WALL_HEIGHT, 1);
  const plane = new PlaneGeometry(1, 1);
  const wallMaterials = {
    wall: new MeshLambertMaterial({ color: palette.cells.wall }),
    door: new MeshLambertMaterial({ color: palette.cells.door }),
    breakable: new MeshLambertMaterial({ color: palette.cells.breakable }),
    kiosk: new MeshLambertMaterial({ color: palette.cells.kiosk }),
  };
  const floor = new MeshLambertMaterial({ color: palette.floor });
  const ceiling = new MeshLambertMaterial({ color: palette.skyTop });
  const exit = new MeshBasicMaterial({ color: palette.cells.exit });
  const surfaces = [new Mesh(plane, floor), new Mesh(plane, ceiling)];
  surfaces.forEach((surface, index) => {
    surface.rotation.x = index === 0 ? -Math.PI / 2 : Math.PI / 2;
    surface.position.set(map.width / 2, index * WALL_HEIGHT, map.height / 2);
    surface.scale.set(map.width, map.height, 1);
    scene.add(surface);
  });
  const meshByCell = map.cells.map(({ kind }, index) => {
    const x = (index % map.width) + 0.5;
    const z = Math.floor(index / map.width) + 0.5;
    if (kind === 'empty') return null;
    if (kind === 'exit') {
      const marker = new Mesh(plane, exit);
      marker.rotation.x = -Math.PI / 2;
      marker.position.set(x, 0.006, z);
      marker.scale.setScalar(0.82);
      scene.add(marker);
      return marker;
    }
    const wall = new Mesh(box, wallMaterials[kind]);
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
      box.dispose();
      plane.dispose();
      [...Object.values(wallMaterials), floor, ceiling, exit].forEach((material) =>
        material.dispose(),
      );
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
  mesh.renderOrder = 1;
  const anchor = new Group();
  anchor.add(mesh);
  rig.add(anchor);
  let previousText = '';
  return {
    update(pose: XRRigidTransform, { state, remaining }: VrHud) {
      const { position, orientation } = pose;
      anchor.position.set(position.x, position.y, position.z);
      anchor.quaternion.set(orientation.x, orientation.y, orientation.z, orientation.w);
      const title = `${remaining} s   •   Score ${state.score}   •   Portes ${state.doorsOpened.length}`;
      const text = `${title}\n${state.lastEvent}`;
      if (text === previousText) return;
      previousText = text;
      ctx.fillStyle = '#17132b';
      ctx.fillRect(0, 0, HUD_WIDTH, HUD_HEIGHT);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(title, HUD_WIDTH / 2, 70, HUD_WIDTH - 48);
      ctx.font = '28px sans-serif';
      ctx.fillText(state.lastEvent, HUD_WIDTH / 2, 136, HUD_WIDTH - 48);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
      material.dispose();
      geometry.dispose();
    },
  };
}

interface VrHud {
  readonly state: GameState;
  readonly remaining: number;
}

type UpdateGame = (now: number, input: InputState, view: PlayerView, step: Point) => VrHud;

export async function createVrView(session: XRSession, map: GridMap, palette = DEFAULT_PALETTE) {
  const scene = new Scene();
  scene.fog = new Fog(palette.skyTop, 2, 11);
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
  const maze = createMaze(scene, map, palette);
  let hud: ReturnType<typeof createHud> | undefined;
  try {
    hud = createHud(rig);
    await renderer.xr.setSession(session);
  } catch (error) {
    maze.dispose();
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
        maze.update(state.map);
        hud.update(head, display);
        renderer.render(scene, camera);
      });
    },
    dispose() {
      referenceSpace?.removeEventListener('reset', resetTracking);
      session.removeEventListener('visibilitychange', resetTracking);
      renderer.setAnimationLoop(null);
      maze.dispose();
      hud.dispose();
      renderer.dispose();
    },
  };
}
