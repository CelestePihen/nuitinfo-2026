import { useEffect, useState } from 'react';
import { fetchScores, type ScoreRow } from '../../lib/api.ts';
import { RESERVES_LEVEL } from '../../lib/game/levels.ts';

export function LeaderboardPage() {
  const [scores, setScores] = useState<ScoreRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchScores(RESERVES_LEVEL.id)
      .then((data) => active && setScores(data.scores))
      .catch(() => active && setError('Classement indisponible pour le moment.'));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1>Classement des explorateurs du temps</h1>
      {error && <p className="error">{error}</p>}
      {!error && scores === null && <p>Chargement…</p>}
      {scores && scores.length === 0 && <p>Aucun score pour l’instant : soyez le premier !</p>}
      {scores && scores.length > 0 && (
        <table>
          <caption>Meilleurs scores — {RESERVES_LEVEL.name} (conservés 30 jours)</caption>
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
      )}
    </>
  );
}
