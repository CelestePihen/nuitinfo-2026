import { useEffect, useRef, useState } from 'react';
import { stepCamera, DEFAULT_SPEEDS } from '../lib/engine/camera.ts';
import {
  GAME_KEYS,
  invertControls,
  mergeInputs,
  readGamepad,
  readKeyboard,
} from '../lib/engine/input.ts';
import { castColumns, facingCell } from '../lib/engine/raycaster.ts';
import { renderFrame } from '../lib/engine/renderer.ts';
import {
  breakWall,
  createGame,
  elapsedMs,
  isEffectActive,
  openDoor,
  speedFactor,
  tick,
} from '../lib/game/game.ts';
import type { GameState, LevelDef } from '../lib/game/types.ts';
import { mascotBus } from '../lib/mascot/bus.ts';

const WIDTH = 640;
const HEIGHT = 360;
const COLUMNS = 320;
const FOV = Math.PI / 3;
const REACH = 1.2;
const SCANNER_RANGE = 3;

export interface GameCanvasProps {
  readonly level: LevelDef;
  readonly onEnd?: (state: GameState) => void;
}

/** Game loop: reads input, advances state, draws in pseudo-3D. */
export function GameCanvas({ level, onEnd }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState<{ state: GameState; remaining: number }>(() => ({
    state: createGame(level, 0),
    remaining: Math.ceil(level.timeLimitMs / 1000),
  }));

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return undefined;
    let state = createGame(level, performance.now());
    let last = performance.now();
    let previousAction = false;
    let previousShoot = false;
    let gamepadAnnounced = false;
    let frame = 0;
    const pressed = new Set<string>();

    const onKeyDown = (event: KeyboardEvent) => {
      if (!GAME_KEYS.has(event.code)) return;
      event.preventDefault();
      pressed.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => pressed.delete(event.code);
    const onBlur = () => pressed.clear();
    const canvas = canvasRef.current;
    canvas?.addEventListener('keydown', onKeyDown);
    canvas?.addEventListener('keyup', onKeyUp);
    canvas?.addEventListener('blur', onBlur);
    let lastHud = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const pad = navigator.getGamepads?.().find((candidate) => candidate !== null) ?? null;
      if (pad && !gamepadAnnounced) {
        gamepadAnnounced = true;
        mascotBus.emit({
          type: 'easterEgg',
          message: 'Manette détectée : mode borne d’arcade 2046 activé !',
        });
      }
      let input = mergeInputs(readKeyboard(pressed), readGamepad(pad));
      if (isEffectActive(state, 'invertControls', now)) input = invertControls(input);

      if (state.status === 'playing') {
        const factor = speedFactor(state, now);
        const speeds = { move: DEFAULT_SPEEDS.move * factor, turn: DEFAULT_SPEEDS.turn };
        state = { ...state, camera: stepCamera(state.map, state.camera, input, dt, speeds) };
        if (input.action && !previousAction) {
          const target = facingCell(state.map, state.camera, REACH);
          if (target) state = openDoor(state, level, target.cellX, target.cellY, now);
        }
        if (input.shoot && !previousShoot) {
          const target = facingCell(state.map, state.camera, SCANNER_RANGE);
          if (target) state = breakWall(state, target.cellX, target.cellY, now);
        }
        state = tick(state, level, now);
        if (state.status !== 'playing') onEnd?.(state);
      }
      previousAction = input.action;
      previousShoot = input.shoot;

      renderFrame(ctx, WIDTH, HEIGHT, castColumns(state.map, state.camera, FOV, COLUMNS));
      // The React HUD refreshes 5 times per second, not on every frame.
      if (now - lastHud > 200 || state.status !== 'playing') {
        lastHud = now;
        setHud({
          state,
          remaining: Math.max(0, Math.ceil((level.timeLimitMs - elapsedMs(state, now)) / 1000)),
        });
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      canvas?.removeEventListener('keydown', onKeyDown);
      canvas?.removeEventListener('keyup', onKeyUp);
      canvas?.removeEventListener('blur', onBlur);
    };
  }, [level, onEnd]);

  return (
    <div>
      <canvas
        ref={canvasRef}
        className="game-canvas"
        width={WIDTH}
        height={HEIGHT}
        tabIndex={0}
        aria-label="Labyrinthe en vue subjective. Cliquez ou tabulez ici puis utilisez le clavier."
        aria-describedby="aide-jeu"
      />
      <div className="hud">
        <span>Score : {hud.state.score}</span>
        <span>Temps restant : {hud.remaining} s</span>
        <span>Portes : {hud.state.doorsOpened.length}</span>
      </div>
      <output aria-live="polite">{hud.state.lastEvent}</output>
    </div>
  );
}
