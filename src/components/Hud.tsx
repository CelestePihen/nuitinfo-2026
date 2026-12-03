import { ControlList } from './Controls.tsx';

export interface HudProps {
  /** Current zone name (hall) or level name (storerooms). */
  readonly place: string;
  readonly maze: boolean;
  readonly showHelp: boolean;
  readonly onToggleHelp: () => void;
  readonly onOpenPlan: () => void;
}

/** Translucent overlay: controls (top left), where you are and the map (top right). */
export function Hud({ place, maze, showHelp, onToggleHelp, onOpenPlan }: HudProps) {
  return (
    <>
      <section className="hud hud--help hud-box" aria-label="Commandes">
        <button
          type="button"
          className="hud__toggle"
          onClick={onToggleHelp}
          aria-expanded={showHelp}
        >
          Aide <kbd>H</kbd>
        </button>
        {showHelp && <ControlList maze={maze} id="aide-commandes" />}
      </section>
      <nav className="hud hud--place hud-box" aria-label="Position">
        <p className="hud__place">{place}</p>
        <button type="button" onClick={onOpenPlan}>
          Plan <kbd>M</kbd>
        </button>
      </nav>
    </>
  );
}
