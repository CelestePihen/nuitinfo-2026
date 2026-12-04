import { Link } from 'react-router';
import { Leaderboard } from '../../components/Leaderboard.tsx';
import { CURRENT_EDITION, ordinal } from '../../content/editions.ts';
import { mascotBus } from '../../lib/mascot/bus.ts';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** Hall du Voyageur's welcome desk: the story, meeting Mnémo, the leaderboard, the pitch again. */
export function HomePage({ onReplayPitch }: { readonly onReplayPitch: () => void }) {
  return (
    <>
      <p>
        Tu reviens de 2046 et tes souvenirs s’effacent. Sauve-les dans les{' '}
        <Link to={PANEL_PATHS.dedale}>réserves</Link> et grimpe au classement.
      </p>
      <p className="fineprint">
        {CURRENT_EDITION.year}, {ordinal(CURRENT_EDITION.edition)} Nuit de l’Info : tu es ici.
      </p>
      <Leaderboard />
      <p className="actions">
        <button type="button" onClick={() => mascotBus.emit({ type: 'summon' })}>
          Saluer Mnémo
        </button>
        <button type="button" onClick={onReplayPitch}>
          Revoir le pitch
        </button>
      </p>
    </>
  );
}
