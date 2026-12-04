import type { GameState } from '../game/types.ts';
import type { Billboard } from './billboards.ts';

export type Inspection = NonNullable<Billboard['action']>;

/** Prompt for the aimed object, e.g. "Webb · Espace pour examiner". */
export function inspectionHint(inspection: Inspection, control: string): string {
  const verb = 'destination' in inspection ? 'entrer' : 'examiner';
  return `${inspection.label} · ${control} pour ${verb}`;
}

export interface VrHudInput {
  readonly state: GameState;
  readonly remaining: number;
  /** Timed maze: run stats. Untimed museum: where the visitor stands. */
  readonly timed: boolean;
  readonly place: string;
  readonly inspection: Billboard['action'];
}

const MUSEUM_TIP = 'Vise une œuvre et appuie sur la gâchette gauche.';

/** The two lines of the panel floating in front of the headset. */
export function vrHudLines({
  state,
  remaining,
  timed,
  place,
  inspection,
}: VrHudInput): readonly [string, string] {
  const detail = inspection ? inspectionHint(inspection, 'Gâchette gauche') : state.lastEvent;
  if (timed) {
    return [
      `${remaining} s   •   Score ${state.score}   •   Portes ${state.doorsOpened.length}`,
      detail,
    ];
  }
  return [place, detail || MUSEUM_TIP];
}
