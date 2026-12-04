import { useState } from 'react';
import { INVENTIONS } from '../../content/inventions.ts';
import { askCroupier } from '../../lib/api.ts';
import { defaultBet, formatNet, isValidBet } from '../../lib/casino/bets.ts';
import {
  GUESS_LABEL,
  WHISPER_COST,
  correctGuess,
  createRealOrFuture,
  croupierMode,
  localWhisper,
  playRealOrFuture,
  type CroupierMode,
  type Guess,
} from '../../lib/casino/vrai-ou-futur.ts';
import { StreakBadge, WorkCard, type GameProps } from './CasinoTable.tsx';
import { BetPicker } from './Chips.tsx';

const GUESSES: readonly Guess[] = ['past', 'future'];

/** "Réel ou futur ?": already happened, or not yet? The dealer may whisper… or bluff. */
export function RealOrFutureGame({ tokens, rng, credit, say }: GameProps) {
  const [game, setGame] = useState(() => createRealOrFuture(INVENTIONS, rng));
  const [bet, setBet] = useState(() => defaultBet(tokens));
  const [whisper, setWhisper] = useState<CroupierMode | null>(null);
  const [asking, setAsking] = useState(false);
  const amount = Math.min(bet, tokens);
  const card = game.current;

  const ask = async () => {
    const mode = croupierMode(rng);
    setAsking(true);
    credit(-WHISPER_COST);
    say('Le croupier se penche vers toi…', 'think');
    let text: string;
    try {
      text = (await askCroupier(card.id, mode)).text;
    } catch {
      text = localWhisper(card, mode);
    }
    setWhisper(mode);
    setAsking(false);
    say(text, 'think');
  };

  const play = (guess: Guess) => {
    const round = playRealOrFuture(game, guess, amount, rng);
    credit(round.net);
    const truth = GUESS_LABEL[correctGuess(card)];
    const bluff = whisper
      ? ` Le croupier ${whisper === 'bluff' ? 'bluffait !' : 'disait vrai.'}`
      : '';
    say(
      `${round.won ? 'Gagné' : 'Perdu'}, ${formatNet(round.net)}. « ${card.title} » : ${truth.toLowerCase()} (${card.year}).${bluff}`,
      round.won ? 'win' : 'lose',
      round.net,
    );
    setWhisper(null);
    setGame(round.state);
  };

  return (
    <div className="casino-game">
      <WorkCard invention={card} showYear={false}>
        <p className="casino-game__question">Déjà arrivé, ou pas encore ?</p>
      </WorkCard>
      <StreakBadge streak={game.streak} />
      <BetPicker bet={amount} tokens={tokens} onChange={setBet} />
      <div className="actions casino-game__choices">
        {GUESSES.map((guess) => (
          <button
            key={guess}
            type="button"
            className="big-button"
            onClick={() => play(guess)}
            disabled={!isValidBet(tokens, amount) || asking}
          >
            {GUESS_LABEL[guess]}
          </button>
        ))}
      </div>
      <p className="actions">
        <button
          type="button"
          onClick={() => void ask()}
          disabled={asking || whisper !== null || tokens < WHISPER_COST + 1}
        >
          Demander au croupier ({WHISPER_COST} jetons)
        </button>
      </p>
      <p className="fineprint">
        Le croupier dit vrai deux fois sur trois. À toi de sentir le bluff.
      </p>
    </div>
  );
}
