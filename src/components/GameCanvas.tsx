import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { moveCamera, type Camera } from '../lib/engine/camera.ts';
import {
  GAME_KEYS,
  mergeInputs,
  NEUTRAL_INPUT,
  readGamepad,
  readKeyboard,
  type InputState,
} from '../lib/engine/input.ts';
import type { Point } from '../lib/engine/map.ts';
import { castColumns } from '../lib/engine/raycaster.ts';
import { renderFrame, type Palette } from '../lib/engine/renderer.ts';
import type { createVrView } from '../lib/engine/vrView.ts';
import {
  createGame,
  currentEra,
  isTimed,
  remainingSeconds,
  shiftTime,
  stepGame,
  type PlayerView,
} from '../lib/game/game.ts';
import { zoneAt } from '../lib/game/places.ts';
import type { GameState, LevelDef, Zone } from '../lib/game/types.ts';
import { mascotBus } from '../lib/mascot/bus.ts';

/** Low internal resolution, scaled up with crisp pixels: the old-school look. */
const HEIGHT = 360;
const DEFAULT_WIDTH = 640;
const FOV = Math.PI / 3;
const HUD_REFRESH_MS = 200;
type VrStatus = 'unavailable' | 'ready' | 'starting' | 'active' | 'error';

export interface GameCanvasProps {
  readonly level: LevelDef;
  readonly palette?: Palette | undefined;
  /** Overrides the level start (e.g. back from the storerooms). */
  readonly spawn?: Camera | undefined;
  /** A panel is open: the world freezes and the timer stops. */
  readonly paused?: boolean;
  readonly vrEnabled?: boolean;
  /** Keys held on the touch pad (key codes, same as the keyboard). */
  readonly virtualKeys?: ReadonlySet<string>;
  readonly onEnd?: (state: GameState) => void;
  readonly onKiosk?: (target: string) => void;
  readonly onZone?: (zone: Zone) => void;
}

/** Canvas width matching the container's aspect ratio (no stretching, no black bars). */
export function canvasWidthFor(clientWidth: number, clientHeight: number): number {
  if (clientWidth <= 0 || clientHeight <= 0) return DEFAULT_WIDTH;
  const width = Math.round((HEIGHT * clientWidth) / clientHeight / 2) * 2;
  return Math.max(240, Math.min(1280, width));
}

/** Shares one run between the desktop canvas and the immersive WebXR view. */
export function GameCanvas(props: GameCanvasProps) {
  const { level, spawn, vrEnabled } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  const enterVr = useRef<(() => Promise<void>) | null>(null);
  const [vrStatus, setVrStatus] = useState<VrStatus>('unavailable');
  const [width, setWidth] = useState(DEFAULT_WIDTH);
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
    let state = createGame(level, performance.now(), spawn);
    let last = performance.now();
    let pausedAt: number | null = null;
    let previousInput = NEUTRAL_INPUT;
    let gamepadAnnounced = false;
    let zoneId: string | null = null;
    let lastHud = 0;
    let frame = 0;
    let desktopRunning = true;
    let disposed = false;
    let starting = false;
    let session: XRSession | null = null;
    let vrView: Awaited<ReturnType<typeof createVrView>> | null = null;
    const pressed = new Set<string>();

    const onKeyDown = (event: KeyboardEvent) => {
      if (!GAME_KEYS.has(event.code)) return;
      event.preventDefault();
      pressed.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => pressed.delete(event.code);
    const onBlur = () => pressed.clear();
    canvas.addEventListener('keydown', onKeyDown);
    canvas.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('blur', onBlur);

    const readDesktopInput = () => {
      const pad = navigator.getGamepads?.().find((candidate) => candidate !== null) ?? null;
      if (pad && !gamepadAnnounced) {
        gamepadAnnounced = true;
        mascotBus.emit({
          type: 'easterEgg',
          message: 'Manette détectée : mode borne d’arcade 2046.',
        });
      }
      const keys = new Set([...pressed, ...(latest.current.virtualKeys ?? [])]);
      return mergeInputs(readKeyboard(keys), readGamepad(pad));
    };

    const step = (
      now: number,
      dt: number,
      input: InputState,
      view?: PlayerView,
      tracked?: Point,
    ) => {
      if (tracked && (tracked.x || tracked.y)) {
        state = { ...state, camera: moveCamera(state.map, state.camera, tracked.x, tracked.y) };
      }
      const next = stepGame(state, level, { now, dt, input, previousInput, ...(view && { view }) });
      state = next.state;
      previousInput = input;
      if (next.kiosk) latest.current.onKiosk?.(next.kiosk);
      if (state.status !== 'playing') {
        latest.current.onEnd?.(state);
        void session?.end().catch(() => undefined);
      }
      const zone = zoneAt(level, state.camera.x, state.camera.y);
      if (zone && zone.id !== zoneId) {
        zoneId = zone.id;
        latest.current.onZone?.(zone);
      }
    };

    const advance = (now: number, input?: InputState, view?: PlayerView, tracked?: Point) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (latest.current.paused) pausedAt ??= now;
      else if (pausedAt !== null) {
        state = shiftTime(state, now - pausedAt);
        pausedAt = null;
      }
      if (pausedAt === null && state.status === 'playing') {
        step(now, dt, input ?? readDesktopInput(), view, tracked);
      }
      const display = { state, remaining: remainingSeconds(state, level, pausedAt ?? now) };
      // The React HUD refreshes 5 times per second, not on every frame.
      if (now - lastHud > HUD_REFRESH_MS || state.status !== 'playing') {
        lastHud = now;
        setHud(display);
      }
      return display;
    };

    const loop = (now: number) => {
      advance(now);
      const columns = castColumns(state.map, state.camera, FOV, Math.round(canvas.width / 2));
      renderFrame(ctx, canvas.width, canvas.height, columns, {
        view: state.camera,
        fov: FOV,
        ...(latest.current.palette ? { palette: latest.current.palette } : {}),
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    const resumeDesktop = () => {
      if (desktopRunning || disposed) return;
      desktopRunning = true;
      last = performance.now();
      previousInput = NEUTRAL_INPUT;
      if (!latest.current.paused && state.status === 'playing') canvas.focus();
      frame = requestAnimationFrame(loop);
    };

    const releaseVr = () => {
      const activeSession = session;
      session = null;
      vrView?.dispose();
      vrView = null;
      return activeSession;
    };

    const canEnterVr = () => !disposed && !latest.current.paused && state.status === 'playing';
    const xr = vrEnabled ? navigator.xr : undefined;
    if (xr) {
      void xr.isSessionSupported('immersive-vr').then(
        (supported) => {
          if (supported && !disposed) setVrStatus('ready');
        },
        () => undefined,
      );

      enterVr.current = async () => {
        if (starting || session || !canEnterVr()) return;
        starting = true;
        setVrStatus('starting');
        try {
          // Request the immersive session within the button's activation, before importing Three.js.
          const requested = await xr.requestSession('immersive-vr', {
            requiredFeatures: ['local-floor'],
          });
          if (!canEnterVr()) {
            await requested.end();
            if (!disposed) setVrStatus('ready');
            return;
          }
          session = requested;
          requested.addEventListener(
            'end',
            () => {
              if (session !== requested) return;
              releaseVr();
              resumeDesktop();
              setVrStatus('ready');
            },
            { once: true },
          );
          const { createVrView: connect } = await import('../lib/engine/vrView.ts');
          if (session !== requested) return;
          const view = await connect(requested, state.map, latest.current.palette);
          if (session !== requested || !canEnterVr()) {
            view.dispose();
            if (session === requested) await requested.end();
            return;
          }
          vrView = view;
          cancelAnimationFrame(frame);
          desktopRunning = false;
          pressed.clear();
          previousInput = NEUTRAL_INPUT;
          last = performance.now();
          view.start(state, advance);
          setVrStatus('active');
        } catch {
          await releaseVr()
            ?.end()
            .catch(() => undefined);
          if (!disposed) {
            resumeDesktop();
            setVrStatus('error');
          }
        } finally {
          starting = false;
        }
      };
    }

    return () => {
      disposed = true;
      enterVr.current = null;
      void releaseVr()
        ?.end()
        .catch(() => undefined);
      cancelAnimationFrame(frame);
      canvas.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('blur', onBlur);
    };
  }, [level, spawn, vrEnabled]);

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
            <dt>Époque</dt>
            <dd>{currentEra(hud.state, level)}</dd>
          </div>
          <div>
            <dt>Portes</dt>
            <dd>{hud.state.doorsOpened.length}</dd>
          </div>
        </dl>
      )}
      <output className="game__event hud-box" aria-live="polite">
        {hud.state.lastEvent}
      </output>
      {vrEnabled &&
        vrStatus !== 'unavailable' &&
        !props.paused &&
        hud.state.status === 'playing' && (
          <div className="game__vr">
            <button
              type="button"
              disabled={vrStatus === 'starting' || vrStatus === 'active'}
              onClick={() => void enterVr.current?.()}
              aria-describedby="aide-vr"
            >
              {vrStatus === 'starting' ? 'Ouverture de la VR…' : 'Jouer en VR'}
            </button>
            <small id="aide-vr" className="hud-box">
              Vise du regard. Stick gauche pour te déplacer, stick droit pour tourner par crans.
              Gâchette gauche pour ouvrir, droite pour scanner.
            </small>
            {vrStatus === 'error' && (
              <output className="hud-box">La VR n’a pas pu démarrer. Tu peux réessayer.</output>
            )}
          </div>
        )}
    </div>
  );
}
