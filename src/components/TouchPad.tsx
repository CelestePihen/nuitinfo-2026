interface PadButton {
  readonly code: string;
  readonly label: string;
  readonly symbol: string;
  readonly mazeOnly?: boolean;
}

const MOVE: readonly PadButton[] = [
  { code: 'KeyW', label: 'Avancer', symbol: '▲' },
  { code: 'ArrowLeft', label: 'Tourner à gauche', symbol: '◀' },
  { code: 'KeyS', label: 'Reculer', symbol: '▼' },
  { code: 'ArrowRight', label: 'Tourner à droite', symbol: '▶' },
];

const ACTIONS: readonly PadButton[] = [
  { code: 'Space', label: 'Utiliser', symbol: 'A' },
  { code: 'KeyF', label: 'Scanner', symbol: 'F', mazeOnly: true },
];

/**
 * On-screen controls for touch screens (shown only with a coarse pointer, see styles.css).
 * Held buttons are written into `keys`, read by the game loop like keyboard key codes.
 */
export function TouchPad({ keys, maze }: { readonly keys: Set<string>; readonly maze: boolean }) {
  const button = ({ code, label, symbol }: PadButton) => {
    const release = () => keys.delete(code);
    return (
      <button
        key={code}
        type="button"
        className={`pad__${code}`}
        aria-label={label}
        onPointerDown={() => keys.add(code)}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        onContextMenu={(event) => event.preventDefault()}
      >
        {symbol}
      </button>
    );
  };

  return (
    <div className="pad">
      <div className="pad__move">{MOVE.map(button)}</div>
      <div className="pad__actions">
        {ACTIONS.filter((action) => maze || !action.mazeOnly).map(button)}
      </div>
    </div>
  );
}
