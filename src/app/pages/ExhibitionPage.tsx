import { Link } from 'react-router';
import { EXHIBITIONS } from '../../content/exhibitions.ts';
import { type InventionStatus } from '../../content/inventions.ts';
import { type RoomId } from '../../content/rooms.ts';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

const STATUS_LABELS: Readonly<Record<InventionStatus, string>> = {
  real: 'Réalisé',
  'real-to-check': 'À vérifier',
  projection: 'Projection',
};

export function ExhibitionPage({ roomId, selection }: { roomId: RoomId; selection: string }) {
  const works = EXHIBITIONS[roomId];
  const selected = works.find(({ invention }) => invention.id === selection);
  return (
    <>
      <ul className="exhibits">
        {(selected ? [selected] : works).map(({ invention, src }) => (
          <li key={invention.id} className="exhibit">
            <img src={src} width="160" height="160" alt="" />
            <div>
              <h3>{invention.title}</h3>
              <p>
                {invention.year} · {STATUS_LABELS[invention.status]}
              </p>
              <p>{invention.description}</p>
            </div>
          </li>
        ))}
      </ul>
      {selected && (
        <p>
          <Link to={PANEL_PATHS[roomId]}>Voir les pièces de la salle</Link>
        </p>
      )}
      <p>
        <Link to={PANEL_PATHS.plan}>Retour au plan du musée</Link>
      </p>
    </>
  );
}
