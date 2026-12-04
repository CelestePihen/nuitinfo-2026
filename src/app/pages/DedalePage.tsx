import { useState, type FormEvent } from 'react';
import { submitScore } from '../../lib/api.ts';
import { elapsedMs, finalScore } from '../../lib/game/game.ts';
import { RESERVES_LEVEL } from '../../lib/game/levels.ts';
import type { GameState } from '../../lib/game/types.ts';
import { validatePseudo } from '../../lib/leaderboard/validation.ts';
import { mascotBus } from '../../lib/mascot/bus.ts';

export type DedalePhase = 'idle' | 'playing' | 'ended';

export interface DedalePageProps {
  readonly phase: DedalePhase;
  /** Final state once the run is over. */
  readonly result: GameState | null;
  readonly onStart: () => void;
  readonly onResume: () => void;
  readonly onLeave: () => void;
}

const PSEUDO_RULE = 'Pseudo : 3 à 16 caractères (lettres, chiffres, espace, _ ou -).';

function ScoreForm({ result }: { readonly result: GameState }) {
  const [pseudo, setPseudo] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const valid = validatePseudo(pseudo);
    if (!valid) {
      setFeedback({ ok: false, text: PSEUDO_RULE });
      mascotBus.emit({ type: 'error', message: PSEUDO_RULE });
      return;
    }
    try {
      await submitScore({
        pseudo: valid,
        levelId: RESERVES_LEVEL.id,
        score: finalScore(result, RESERVES_LEVEL),
        durationMs: Math.max(1000, Math.round(elapsedMs(result, 0))),
        doors: result.doorsOpened.length,
      });
      setFeedback({ ok: true, text: 'Score enregistré.' });
      mascotBus.emit({ type: 'success', message: 'ton score est au classement.' });
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Envoi impossible.';
      setFeedback({ ok: false, text });
      mascotBus.emit({ type: 'error', message: text });
    }
  };

  return (
    <form onSubmit={onSubmit} className="actions">
      <label htmlFor="pseudo">Pseudo (pas ton vrai nom)</label>
      <input
        id="pseudo"
        value={pseudo}
        onChange={(event) => setPseudo(event.target.value)}
        maxLength={16}
        autoComplete="off"
      />
      <button type="submit">Enregistrer</button>
      {feedback && (
        <output className={feedback.ok ? 'success' : 'error'} aria-live="polite">
          {feedback.text}
        </output>
      )}
    </form>
  );
}

/** Storerooms gate (Lasergame challenge): rules, run in progress, results and leaderboard entry. */
export function DedalePage({ phase, result, onStart, onResume, onLeave }: DedalePageProps) {
  if (phase === 'playing') {
    return (
      <>
        <p>Partie en cours. Le chrono est en pause.</p>
        <p className="actions">
          <button type="button" onClick={onResume}>
            Reprendre
          </button>
          <button type="button" onClick={onLeave}>
            Abandonner
          </button>
        </p>
      </>
    );
  }

  if (phase === 'ended' && result) {
    const won = result.status === 'won';
    return (
      <>
        <p className="big">{won ? 'Sortie trouvée.' : 'Temps écoulé.'}</p>
        <p>Score final : {finalScore(result, RESERVES_LEVEL)}</p>
        {won && <ScoreForm result={result} />}
        <p className="actions">
          <button type="button" onClick={onStart}>
            Rejouer
          </button>
          <button type="button" onClick={onLeave}>
            Retour au hall
          </button>
        </p>
      </>
    );
  }

  return (
    <>
      <p>
        3 minutes pour atteindre 2046. Chaque porte est une époque et cache un effet. Traverse
        certaines époques dans l’ordre : secret.
      </p>
      <p className="actions">
        <button type="button" onClick={onStart}>
          Entrer
        </button>
      </p>
    </>
  );
}
