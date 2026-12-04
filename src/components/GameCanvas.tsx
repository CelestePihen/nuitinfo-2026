import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { inspectableBillboard, loadSceneImages, type Billboard } from '../lib/engine/billboards.ts';
import { DEFAULT_SPEEDS, stepCamera, type Camera } from '../lib/engine/camera.ts';
import {
  GAME_KEYS,
  invertControls,
  mergeInputs,
  readGamepad,
  readKeyboard,
} from '../lib/engine/input.ts';
import { castColumns, facingCell } from '../lib/engine/raycaster.ts';
import { renderFrame, WALL_TEXTURES, type Palette } from '../lib/engine/renderer.ts';
import {
  breakWall,
  createGame,
  isEffectActive,
  isTimed,
  openDoor,
  remainingSeconds,
  shiftTime,
  speedFactor,
  tick,
} from '../lib/game/game.ts';
import { kioskTarget, zoneAt } from '../lib/game/places.ts';
import type { GameState, LevelDef, Zone } from '../lib/game/types.ts';
import { mascotBus } from '../lib/mascot/bus.ts';
import { MiniMap } from './MiniMap.tsx';

/** Low internal resolution, scaled up with crisp pixels: the old-school look. */
const HEIGHT = 360;
const DEFAULT_WIDTH = 640;
const FOV = Math.PI / 3;
const REACH = 1.2;
const SCANNER_RANGE = 3;
const HUD_REFRESH_MS = 200;

export interface GameCanvasProps {
  readonly level: LevelDef;
  readonly palette?: Palette | undefined;
  /** Overrides the level start (e.g. back from the storerooms). */
  readonly spawn?: Camera | undefined;
  /** A panel is open: the world freezes and the timer stops. */
  readonly paused?: boolean;
  /** Keys held on the touch pad (key codes, same as the keyboard). */
  readonly virtualKeys?: ReadonlySet<string>;
  readonly onEnd?: (state: GameState) => void;
  readonly onKiosk?: (target: string) => void;
  readonly onInspect?: (path: string) => void;
  readonly onZone?: (zone: Zone) => void;
}

/** Canvas width matching the container's aspect ratio (no stretching, no black bars). */
export function canvasWidthFor(clientWidth: number, clientHeight: number): number {
  if (clientWidth <= 0 || clientHeight <= 0) return DEFAULT_WIDTH;
  const width = Math.round((HEIGHT * clientWidth) / clientHeight / 2) * 2;
  return Math.max(240, Math.min(1280, width));
}

/** Game loop: reads input, advances state, draws in pseudo-3D. */
export function GameCanvas(props: GameCanvasProps) {
  const { level, spawn } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [inspection, setInspection] = useState<Billboard['action']>();
  const [hud, setHud] = useState(() => {
    const state = createGame(level, 0, spawn);
    return { state, remaining: remainingSeconds(state, level, 0) };
  });

  // The loop reads the latest props without restarting (which would reset the game).
  useLayoutEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    if (!props.paused) canvasRef.current?.focus();
  }, [props.paused]);

  useEffect(() => {
    const resize = () => {
      const parent = canvasRef.current?.parentElement;
      if (parent) setWidth(canvasWidthFor(parent.clientWidth, parent.clientHeight));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;
    const objects = level.objects ?? [];
    const images = loadSceneImages(
      objects.map(({ src }) => src),
      Object.values(WALL_TEXTURES),
    );
    let lastScene:
      | {
          camera: Camera;
          map: GameState['map'];
          width: number;
          imageCount: number;
          palette: Palette | undefined;
        }
      | undefined;
    let targetObject: Billboard['action'];
    let state = createGame(level, performance.now(), spawn);
    let last = performance.now();
    let pausedAt: number | null = null;
    let previousAction = false;
    let previousShoot = false;
    let gamepadAnnounced = false;
    let zoneId: string | null = null;
    let lastHud = 0;
    let frame = 0;
    const pressed = new Set<string>();

    let actionPressed = false;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!GAME_KEYS.has(event.code)) return;
      event.preventDefault();
      pressed.add(event.code);
      if (!event.repeat && (event.code === 'Space' || event.code === 'Enter')) actionPressed = true;
    };
    const onKeyUp = (event: KeyboardEvent) => pressed.delete(event.code);
    const onBlur = () => {
      pressed.clear();
      actionPressed = false;
    };
    canvas.addEventListener('keydown', onKeyDown);
    canvas.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('blur', onBlur);

    const act = (now: number, action: boolean, shoot: boolean) => {
      if (actionPressed || (action && !previousAction)) {
        if (targetObject && 'destination' in targetObject) {
          state = { ...state, camera: targetObject.destination };
          targetObject = undefined;
          setInspection(undefined);
        } else if (targetObject) latest.current.onInspect?.(targetObject.path);
        else {
          const target = facingCell(state.map, state.camera, REACH);
          const kiosk = target ? kioskTarget(level, target.cell) : null;
          if (kiosk) latest.current.onKiosk?.(kiosk);
          else if (target) state = openDoor(state, level, target.cellX, target.cellY, now);
        }
      }
      if (shoot && !previousShoot) {
        const target = facingCell(state.map, state.camera, SCANNER_RANGE);
        if (target) state = breakWall(state, target.cellX, target.cellY, now);
      }
      actionPressed = false;
      previousAction = action;
      previousShoot = shoot;
    };

    const step = (now: number, dt: number) => {
      const pad = navigator.getGamepads?.().find((candidate) => candidate !== null) ?? null;
      if (pad && !gamepadAnnounced) {
        gamepadAnnounced = true;
        mascotBus.emit({
          type: 'easterEgg',
          message: 'Manette détectée : mode borne d’arcade 2046.',
        });
      }
      const keys = new Set([...pressed, ...(latest.current.virtualKeys ?? [])]);
      let input = mergeInputs(readKeyboard(keys), readGamepad(pad));
      if (isEffectActive(state, 'invertControls', now)) input = invertControls(input);
      const speeds = { ...DEFAULT_SPEEDS, move: DEFAULT_SPEEDS.move * speedFactor(state, now) };
      state = { ...state, camera: stepCamera(state.map, state.camera, input, dt, speeds, objects) };
      const nextTarget = inspectableBillboard(state.map, state.camera, objects);
      if (nextTarget !== targetObject) {
        targetObject = nextTarget;
        setInspection(nextTarget);
      }
      act(now, input.action, input.shoot);
      state = tick(state, level, now);
      if (state.status !== 'playing') latest.current.onEnd?.(state);
      const zone = zoneAt(level, state.camera.x, state.camera.y);
      if (zone && zone.id !== zoneId) {
        zoneId = zone.id;
        latest.current.onZone?.(zone);
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (latest.current.paused) pausedAt ??= now;
      else if (pausedAt !== null) {
        state = shiftTime(state, now - pausedAt);
        pausedAt = null;
      }
      if (pausedAt === null && state.status === 'playing') step(now, dt);

      const { camera, map } = state;
      const palette = latest.current.palette;
      if (
        !lastScene ||
        lastScene.camera.x !== camera.x ||
        lastScene.camera.y !== camera.y ||
        lastScene.camera.angle !== camera.angle ||
        lastScene.map !== map ||
        lastScene.width !== canvas.width ||
        lastScene.imageCount !== images.size ||
        lastScene.palette !== palette
      ) {
        const columns = castColumns(state.map, state.camera, FOV, Math.round(canvas.width / 2));
        renderFrame(ctx, canvas.width, canvas.height, columns, {
          view: state.camera,
          fov: FOV,
          images,
          objects,
          ...(latest.current.palette ? { palette: latest.current.palette } : {}),
        });
        lastScene = { camera, map, width: canvas.width, imageCount: images.size, palette };
      }
      // The React HUD refreshes 5 times per second, not on every frame.
      if (now - lastHud > HUD_REFRESH_MS || state.status !== 'playing') {
        lastHud = now;
        setHud({ state, remaining: remainingSeconds(state, level, pausedAt ?? now) });
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('blur', onBlur);
    };
  }, [level, spawn]);

  return (
    <div className="game">
      <canvas
        ref={canvasRef}
        className="game__canvas"
        width={width}
        height={HEIGHT}
        tabIndex={0}
        aria-label={`${level.name} en vue subjective. Clique ou tabule ici, puis joue au clavier.`}
        aria-describedby="aide-commandes"
      />
      {!props.paused && (
        <MiniMap map={hud.state.map} camera={hud.state.camera} objects={level.objects} />
      )}
      {level.objects && <span className="game__reticle" aria-hidden="true" />}
      {isTimed(level) && (
        <dl className="game__stats hud-box">
          <div>
            <dt>Temps</dt>
            <dd>{hud.remaining} s</dd>
          </div>
          <div>
            <dt>Score</dt>
            <dd>{hud.state.score}</dd>
          </div>
          <div>
            <dt>Portes</dt>
            <dd>{hud.state.doorsOpened.length}</dd>
          </div>
        </dl>
      )}
      <output className="game__event hud-box" aria-live="polite">
        {inspection && !props.paused
          ? `${inspection.label} · Espace pour ${'destination' in inspection ? 'entrer' : 'examiner'}`
          : hud.state.lastEvent}
      </output>
    </div>
  );
}
