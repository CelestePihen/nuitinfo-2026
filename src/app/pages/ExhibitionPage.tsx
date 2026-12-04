import { useEffect, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router';
import { EXHIBITIONS, artworkOf } from '../../content/exhibitions.ts';
import {
  inventionsByRoom,
  type Invention,
  type InventionStatus,
} from '../../content/inventions.ts';
import { getRoom, type RoomId } from '../../content/rooms.ts';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

const STATUS_LABELS: Readonly<Record<InventionStatus, string>> = {
  real: 'Réalisé',
  projection: 'Projection',
};

function workPath(roomId: RoomId, invention: Invention): string {
  return `${PANEL_PATHS[roomId]}#${invention.id}`;
}

/** Typing in a field must not flip the works. */
function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

/** Museum label ("cartel") of one work: big artwork, era and status badges, neighbours in the room. */
function Cartel({ roomId, invention }: { readonly roomId: RoomId; readonly invention: Invention }) {
  const navigate = useNavigate();
  const works = inventionsByRoom(roomId);
  const index = works.findIndex((work) => work.id === invention.id);
  const previous = works[index - 1];
  const next = works[index + 1];
  const art = artworkOf(invention.id);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      let target: Invention | undefined;
      if (event.key === 'ArrowLeft') target = previous;
      else if (event.key === 'ArrowRight') target = next;
      if (target) void navigate(workPath(roomId, target));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, roomId, previous, next]);

  return (
    <>
      <article className="cartel">
        <figure className="cartel__art">
          {art ? (
            <img src={art} width="220" height="220" alt="" />
          ) : (
            <span className="cartel__plaque" aria-hidden="true">
              {invention.year}
            </span>
          )}
        </figure>
        <div className="cartel__label">
          <p className="cartel__room">
            {getRoom(roomId)?.name} · œuvre {index + 1} sur {works.length}
          </p>
          <h3>{invention.title}</h3>
          <p className="cartel__badges">
            <span className="badge">{invention.year}</span>{' '}
            <span className={`badge badge--${invention.status}`}>
              {STATUS_LABELS[invention.status]}
            </span>
          </p>
          <p>{invention.description}</p>
        </div>
      </article>
      <nav className="cartel__nav" aria-label="Œuvres de la salle">
        {previous ? (
          <Link to={workPath(roomId, previous)} rel="prev">
            ← {previous.year} {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={workPath(roomId, next)} rel="next">
            {next.title} {next.year} →
          </Link>
        )}
      </nav>
      <p className="fineprint">Flèches ← → : œuvre précédente ou suivante.</p>
      <p>
        <Link to={PANEL_PATHS[roomId]}>Voir les pièces de la salle</Link>
      </p>
    </>
  );
}

/** A work aimed at in the hall (/salles/<room>#<work>), or the room's featured works. */
export function ExhibitionPage({ roomId, selection }: { roomId: RoomId; selection: string }) {
  const selected = inventionsByRoom(roomId).find((invention) => invention.id === selection);
  const style = { ['--room-color' as string]: getRoom(roomId)?.color ?? '' } as CSSProperties;
  return (
    <div style={style}>
      {selected ? (
        <Cartel roomId={roomId} invention={selected} />
      ) : (
        <ul className="exhibits">
          {EXHIBITIONS[roomId].map(({ invention, src }) => (
            <li key={invention.id} className="exhibit">
              <img src={src} width="160" height="160" alt="" />
              <div>
                <h3>
                  <Link to={workPath(roomId, invention)}>{invention.title}</Link>
                </h3>
                <p>
                  {invention.year} · {STATUS_LABELS[invention.status]}
                </p>
                <p>{invention.description}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p>
        <Link to={PANEL_PATHS.plan}>Retour au plan du musée</Link>
      </p>
    </div>
  );
}
