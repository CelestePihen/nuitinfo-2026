import { Link } from 'react-router';
import { ControlList } from '../../components/Controls.tsx';
import { LOST_ROOM_ROUTE, planSpaces } from '../../content/museum.ts';

/** Museum map: every place without walking (keyboard, screen reader, touch). */
export function PlanPage() {
  return (
    <>
      <ul className="plan">
        {planSpaces().map((space) => (
          <li key={space.id}>
            <Link to={space.route}>{space.name}</Link> <span>{space.detail}</span>
          </li>
        ))}
        <li>
          <Link to={LOST_ROOM_ROUTE}>Une porte effacée…</Link>
        </li>
      </ul>
      <h3>Commandes</h3>
      <ControlList />
      <p className="fineprint">
        Clavier QWERTY : WASD. Manette : sticks, A pour utiliser, RT pour scanner.
      </p>
    </>
  );
}
