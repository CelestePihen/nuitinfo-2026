import { useCallback, useState, type FormEvent } from 'react';
import { GameCanvas } from '../../components/GameCanvas.tsx';
import { submitScore } from '../../lib/api.ts';
import { elapsedMs, finalScore } from '../../lib/game/game.ts';
import { RESERVES_LEVEL } from '../../lib/game/levels.ts';
import type { GameState } from '../../lib/game/types.ts';
import { validatePseudo } from '../../lib/leaderboard/validation.ts';
import { mascotBus } from '../../lib/mascot/bus.ts';

export function VisitPage() {
  const [ended, setEnded] = useState<GameState | null>(null);
  const [run, setRun] = useState(0);
  const [pseudo, setPseudo] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const onEnd = useCallback((state: GameState) => setEnded(state), []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ended) return;
    const valid = validatePseudo(pseudo);
    if (!valid) {
      const text = 'Pseudo : 3 à 16 caractères (lettres, chiffres, espace, _ ou -).';
      setFeedback({ ok: false, text });
      mascotBus.emit({ type: 'error', message: text });
      return;
    }
    try {
      await submitScore({
        pseudo: valid,
        levelId: RESERVES_LEVEL.id,
        score: finalScore(ended, RESERVES_LEVEL),
        durationMs: Math.max(1000, Math.round(elapsedMs(ended, 0))),
        doors: ended.doorsOpened.length,
      });
      setFeedback({ ok: true, text: 'Score enregistré !' });
      mascotBus.emit({ type: 'success', message: 'votre score est au classement.' });
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Envoi impossible';
      setFeedback({ ok: false, text });
      mascotBus.emit({ type: 'error', message: text });
    }
  };

  return (
    <>
      <h1>Visite immersive : les réserves du musée</h1>
      <section id="aide-jeu" aria-label="Aide">
        <p>
          Cliquez sur le jeu puis : <kbd>Z</kbd>/<kbd>S</kbd> ou flèches pour avancer/reculer,{' '}
          <kbd>Q</kbd>/<kbd>D</kbd> pour vous décaler, <kbd>←</kbd>/<kbd>→</kbd> pour tourner,{' '}
          <kbd>Espace</kbd> pour ouvrir une porte, <kbd>F</kbd> pour tirer au scanner sur un mur
          fissuré. Une manette fonctionne aussi…
        </p>
        <p>
          Chaque porte cache un effet (points, commandes inversées, téléportation…). Certaines
          séquences de portes déclenchent un secret.
        </p>
      </section>
      <GameCanvas key={run} level={RESERVES_LEVEL} onEnd={onEnd} />
      {ended && (
        <section aria-label="Fin de partie">
          <h2>{ended.status === 'won' ? 'Bravo !' : 'Partie terminée'}</h2>
          <p>Score final : {finalScore(ended, RESERVES_LEVEL)}</p>
          {ended.status === 'won' && (
            <form onSubmit={onSubmit}>
              <label htmlFor="pseudo">Pseudo pour le classement (pas votre vrai nom)</label>{' '}
              <input
                id="pseudo"
                value={pseudo}
                onChange={(event) => setPseudo(event.target.value)}
                maxLength={16}
              />{' '}
              <button type="submit">Enregistrer</button>
            </form>
          )}
          {feedback && <p className={feedback.ok ? 'success' : 'error'}>{feedback.text}</p>}
          <button
            type="button"
            onClick={() => {
              setEnded(null);
              setFeedback(null);
              setRun((n) => n + 1);
            }}
          >
            Rejouer
          </button>
        </section>
      )}
    </>
  );
}
