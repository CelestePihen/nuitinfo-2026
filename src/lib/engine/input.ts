/**
 * Player input: keyboard (physical key codes, so AZERTY ZQSD = QWERTY WASD)
 * and gamepad (Gamepad API, "2046 arcade cabinet" easter egg).
 */
export interface InputState {
  readonly forward: number;
  readonly strafe: number;
  readonly turn: number;
  readonly action: boolean;
  readonly shoot: boolean;
}

export const NEUTRAL_INPUT: InputState = {
  forward: 0,
  strafe: 0,
  turn: 0,
  action: false,
  shoot: false,
};

export const KEY_BINDINGS = {
  forward: ['KeyW', 'ArrowUp'],
  backward: ['KeyS', 'ArrowDown'],
  strafeLeft: ['KeyA'],
  strafeRight: ['KeyD'],
  turnLeft: ['ArrowLeft', 'KeyQ'],
  turnRight: ['ArrowRight', 'KeyE'],
  action: ['Space', 'Enter'],
  shoot: ['KeyF'],
} as const;

/** Keys whose default behavior (page scrolling) is blocked while playing. */
export const GAME_KEYS: ReadonlySet<string> = new Set(Object.values(KEY_BINDINGS).flat());

function anyPressed(pressed: ReadonlySet<string>, codes: readonly string[]): boolean {
  return codes.some((code) => pressed.has(code));
}

function axis(negative: boolean, positive: boolean): number {
  return (positive ? 1 : 0) - (negative ? 1 : 0);
}

export function readKeyboard(pressed: ReadonlySet<string>): InputState {
  return {
    forward: axis(
      anyPressed(pressed, KEY_BINDINGS.backward),
      anyPressed(pressed, KEY_BINDINGS.forward),
    ),
    strafe: axis(
      anyPressed(pressed, KEY_BINDINGS.strafeLeft),
      anyPressed(pressed, KEY_BINDINGS.strafeRight),
    ),
    turn: axis(
      anyPressed(pressed, KEY_BINDINGS.turnLeft),
      anyPressed(pressed, KEY_BINDINGS.turnRight),
    ),
    action: anyPressed(pressed, KEY_BINDINGS.action),
    shoot: anyPressed(pressed, KEY_BINDINGS.shoot),
  };
}

export interface GamepadSnapshot {
  readonly axes: readonly number[];
  readonly buttons: readonly { readonly pressed: boolean }[];
}

/** W3C "standard" mapping: left stick = move, right stick = turn, A = action, RT = shoot. */
export function readGamepad(pad: GamepadSnapshot | null, deadzone = 0.2): InputState {
  if (!pad) return NEUTRAL_INPUT;
  const dz = (value: number | undefined) =>
    value === undefined || Math.abs(value) < deadzone ? 0 : value;
  const button = (index: number) => pad.buttons[index]?.pressed ?? false;
  return {
    forward: -dz(pad.axes[1]),
    strafe: dz(pad.axes[0]),
    turn: dz(pad.axes[2]),
    action: button(0),
    shoot: button(7) || button(5),
  };
}

const clampAxis = (value: number) => Math.max(-1, Math.min(1, value));

export function mergeInputs(a: InputState, b: InputState): InputState {
  return {
    forward: clampAxis(a.forward + b.forward),
    strafe: clampAxis(a.strafe + b.strafe),
    turn: clampAxis(a.turn + b.turn),
    action: a.action || b.action,
    shoot: a.shoot || b.shoot,
  };
}

/** "Inverted controls" door effect. */
export function invertControls(input: InputState): InputState {
  return { ...input, forward: -input.forward, strafe: -input.strafe, turn: -input.turn };
}
