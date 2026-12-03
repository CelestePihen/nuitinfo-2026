import { Link } from 'react-router';
import { Leaderboard } from '../../components/Leaderboard.tsx';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** Welcome desk: the story in one line, the leaderboard, the pitch again. */
export function HomePage({ onReplayPitch }: { readonly onReplayPitch: () => void }) {
  return (
    <>
      <p>
        Tu reviens de 2046 et tes souvenirs s’effacent. Sauve-les dans les{' '}
        <Link to={PANEL_PATHS.dedale}>réserves</Link> et grimpe au classement.
      </p>
      <Leaderboard />
      <p>
        <button type="button" onClick={onReplayPitch}>
          Revoir le pitch
        </button>
      </p>
    </>
  );
}
