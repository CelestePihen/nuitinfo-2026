import { useState } from 'react';
import { INVENTIONS } from '../../content/inventions.ts';
import { defaultBet, formatNet, isValidBet } from '../../lib/casino/bets.ts';
import {
  ORDER_LABEL,
  createEarlierLater,
  playEarlierLater,
  type Order,
} from '../../lib/casino/plus-tot-plus-tard.ts';
import { StreakBadge, WorkCard, type GameProps } from './CasinoTable.tsx';
import { BetPicker } from './Chips.tsx';

const ORDERS: readonly Order[] = ['earlier', 'later'];

/** "Plus tôt ou plus tard ?": is the next work older or more recent than this one? */
export function EarlierLaterGame({ tokens, rng, credit, say }: GameProps) {
  const [game, setGame] = useState(() => createEarlierLater(INVENTIONS, rng));
  const [bet, setBet] = useState(() => defaultBet(tokens));
  const amount = Math.min(bet, tokens);

  const play = (guess: Order) => {
    const round = playEarlierLater(game, guess, amount, rng);
    credit(round.net);
    say(
      `${round.won ? 'Gagné' : 'Perdu'}, ${formatNet(round.net)}. « ${round.revealed.title} » date de ${round.revealed.year}.`,
      round.won ? 'win' : 'lose',
      round.net,
    );
    setGame(round.state);
  };

  return (
    <div className="casino-game">
      <WorkCard invention={game.current} showYear>
        <p className="casino-game__question">La prochaine œuvre : plus tôt ou plus tard ?</p>
      </WorkCard>
      <StreakBadge streak={game.streak} />
      <BetPicker bet={amount} tokens={tokens} onChange={setBet} />
      <div className="actions casino-game__choices">
        {ORDERS.map((order) => (
          <button
            key={order}
            type="button"
            className="big-button"
            onClick={() => play(order)}
            disabled={!isValidBet(tokens, amount)}
          >
            {ORDER_LABEL[order]} que {game.current.year}
          </button>
        ))}
      </div>
      <p className="fineprint">Même année : c’est gagné.</p>
    </div>
  );
}
