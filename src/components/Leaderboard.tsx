import { useEffect, useState } from 'react';
import { fetchScores, type ScoreRow } from '../lib/api.ts';
import { RESERVES_LEVEL } from '../lib/game/levels.ts';

/** Server leaderboard of the storerooms (scores kept 30 days). */
export function Leaderboard() {
  const [scores, setScores] = useState<ScoreRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchScores(RESERVES_LEVEL.id)
      .then((data) => active && setScores(data.scores))
      .catch(() => active && setError(true));
    return () => {
      active = false;
    };
  }, []);

  if (error) return <p className="error">Classement indisponible. Réessaie plus tard.</p>;
  if (scores === null) return <p>Chargement du classement…</p>;
  if (scores.length === 0) return <p>Classement vide. La première place est libre.</p>;
  return (
    <table className="leaderboard">
      <caption>Classement des réserves, 30 derniers jours</caption>
      <thead>
        <tr>
          <th scope="col">Rang</th>
          <th scope="col">Pseudo</th>
          <th scope="col">Score</th>
          <th scope="col">Temps</th>
          <th scope="col">Portes</th>
        </tr>
      </thead>
      <tbody>
        {scores.map((row, index) => (
          <tr key={`${row.pseudo}-${row.createdAt}`}>
            <td>{index + 1}</td>
            <td>{row.pseudo}</td>
            <td>{row.score}</td>
            <td>{Math.round(row.durationMs / 1000)} s</td>
            <td>{row.doors}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
