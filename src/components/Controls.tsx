/** Keyboard controls, shown in the HUD and in the museum map (single source). */
export interface Control {
  readonly keys: readonly string[];
  readonly action: string;
  /** Only useful in the storerooms (timed maze). */
  readonly mazeOnly?: boolean;
}

export const CONTROLS: readonly Control[] = [
  { keys: ['Z', 'Q', 'S', 'D'], action: 'Se déplacer' },
  { keys: ['←', '→'], action: 'Tourner' },
  { keys: ['Espace'], action: 'Utiliser, ouvrir' },
  { keys: ['F'], action: 'Scanner un mur fissuré', mazeOnly: true },
  { keys: ['M'], action: 'Plan' },
  { keys: ['H'], action: 'Aide' },
  { keys: ['Échap'], action: 'Fermer' },
];

export function ControlList({
  maze = true,
  id,
}: {
  readonly maze?: boolean;
  readonly id?: string;
}) {
  return (
    <dl className="controls" id={id}>
      {CONTROLS.filter((control) => maze || !control.mazeOnly).map((control) => (
        <div key={control.action}>
          <dt>
            {control.keys.map((key) => (
              <kbd key={key}>{key}</kbd>
            ))}
          </dt>
          <dd>{control.action}</dd>
        </div>
      ))}
    </dl>
  );
}
