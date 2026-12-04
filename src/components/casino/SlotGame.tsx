import { useState, type CSSProperties } from 'react';
import { mascotBus } from '../../lib/mascot/bus.ts';
import { defaultBet, formatNet, isValidBet } from '../../lib/casino/bets.ts';
import {
  COMBINATION_LABEL,
  JACKPOT_ID,
  JACKPOT_MULTIPLIER,
  PAIR_MULTIPLIER,
  SYMBOLS,
  TRIPLE_MULTIPLIER,
  combination,
  slotNet,
  spinReels,
  type ReelSymbol,
  type Reels,
} from '../../lib/casino/machine.ts';
import type { GameProps } from './CasinoTable.tsx';
import { BetPicker } from './Chips.tsx';
import { useReveal } from './useReveal.ts';

const STAR = SYMBOLS.find((symbol) => symbol.id === JACKPOT_ID) as ReelSymbol;
const START: Reels = [STAR, STAR, STAR];
const REEL_POSITIONS = ['gauche', 'centre', 'droite'] as const;

/** "Machine à souvenirs": three reels of the museum's rooms, and the 2046 star. */
export function SlotGame({ tokens, rng, credit, say }: GameProps) {
  const [reels, setReels] = useState<Reels>(START);
  const [bet, setBet] = useState(() => defaultBet(tokens));
  const { spinning, reveal } = useReveal();
  const amount = Math.min(bet, tokens);

  const pull = () => {
    const result = spinReels(rng);
    const net = slotNet(amount, result);
    const combo = combination(result);
    credit(-amount);
    say('Les rouleaux tournent…', 'think');
    reveal(() => {
      setReels(result);
      credit(net + amount);
      const names = result.map((symbol) => symbol.label).join(', ');
      say(
        `${names}. ${COMBINATION_LABEL[combo]} ${formatNet(net)}.`,
        net > 0 ? 'win' : 'lose',
        net,
      );
      if (combo === 'jackpot')
        mascotBus.emit({ type: 'easterEgg', message: 'Jackpot 2046 ! Je l’avais vu venir.' });
    });
  };

  return (
    <div className="casino-game">
      <div className={`slot${spinning ? ' slot--spinning' : ''}`} aria-hidden="true">
        {REEL_POSITIONS.map((position, index) => (
          <span
            key={position}
            className="slot__reel"
            style={{ ['--symbol-color' as string]: reels[index]?.color } as CSSProperties}
          >
            {reels[index]?.glyph}
          </span>
        ))}
      </div>
      <dl className="paytable">
        <div>
          <dt>2046 · 2046 · 2046</dt>
          <dd>x{JACKPOT_MULTIPLIER}</dd>
        </div>
        <div>
          <dt>Trois salles identiques</dt>
          <dd>x{TRIPLE_MULTIPLIER}</dd>
        </div>
        <div>
          <dt>Une paire</dt>
          <dd>x{String(PAIR_MULTIPLIER).replace('.', ',')}</dd>
        </div>
      </dl>
      <BetPicker bet={amount} tokens={tokens} onChange={setBet} disabled={spinning} />
      <p className="actions casino-game__choices">
        <button
          type="button"
          className="big-button"
          onClick={pull}
          disabled={spinning || !isValidBet(tokens, amount)}
        >
          Tirer le levier
        </button>
      </p>
    </div>
  );
}
