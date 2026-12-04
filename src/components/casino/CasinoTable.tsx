import type { CSSProperties, ReactNode } from 'react';
import { artworkOf } from '../../content/exhibitions.ts';
import type { Invention } from '../../content/inventions.ts';
import { getRoom } from '../../content/rooms.ts';
import { streakMultiplier } from '../../lib/casino/bets.ts';
import type { Rng } from '../../lib/random.ts';
import type { Mood } from './Croupier.tsx';

/** What every casino game receives from the casino panel. */
export interface GameProps {
  readonly tokens: number;
  readonly rng: Rng;
  /** Adds a round's net result to the wallet (negative when lost). */
  readonly credit: (net: number) => void;
  /** Makes the dealer speak; `net` is the round's result, to cheer big wins. */
  readonly say: (message: string, mood: Mood, net?: number) => void;
}

/** A museum work as a playing card: its room, its artwork when it has one, its title. */
export function WorkCard({
  invention,
  showYear,
  children,
}: {
  readonly invention: Invention;
  readonly showYear: boolean;
  readonly children?: ReactNode;
}) {
  const room = getRoom(invention.roomId);
  const art = artworkOf(invention.id);
  const style = { ['--room-color' as string]: room?.color ?? '' } as CSSProperties;
  return (
    <article className="work-card" style={style} key={invention.id}>
      {art ? (
        <img className="work-card__art" src={art} width="96" height="96" alt="" />
      ) : (
        <span className="work-card__art work-card__art--plain" aria-hidden="true">
          {showYear ? invention.year : '?'}
        </span>
      )}
      <div>
        <p className="work-card__room">
          {room?.name}
          {showYear && (
            <>
              {' · '}
              <time dateTime={String(invention.year)}>{invention.year}</time>
            </>
          )}
        </p>
        <h3>{invention.title}</h3>
        <p>{invention.description}</p>
        {children}
      </div>
    </article>
  );
}

/** Streak and current multiplier, for the two quiz tables. */
export function StreakBadge({ streak }: { readonly streak: number }) {
  if (streak === 0) return null;
  return (
    <p className="streak">
      Série {streak} : gains x{String(streakMultiplier(streak)).replace('.', ',')}
    </p>
  );
}
