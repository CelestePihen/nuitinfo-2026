import type { CSSProperties } from 'react';
import type { Invention } from '../content/inventions.ts';
import { getRoom } from '../content/rooms.ts';

export const STATUS_LABEL = {
  real: 'Accompli',
  'real-to-check': 'Accompli (récent)',
  projection: 'Souvenir du futur',
} as const;

/** Room accent color as a CSS custom property, used by `.card` borders. */
export function roomStyle(roomId: string): CSSProperties {
  return { ['--room-color' as string]: getRoom(roomId)?.color ?? '' };
}

/** One museum exhibit: year, title, description and status (past or future). */
export function InventionCard({ invention }: { readonly invention: Invention }) {
  return (
    <li className="card" style={roomStyle(invention.roomId)}>
      <h3>
        <time dateTime={String(invention.year)}>{invention.year}</time> — {invention.title}
      </h3>
      <p>{invention.description}</p>
      <p>
        <small>{STATUS_LABEL[invention.status]}</small>
      </p>
    </li>
  );
}
