import { useState, type CSSProperties } from 'react';
import { INVENTIONS } from '../../content/inventions.ts';
import { defaultBet, formatNet, isValidBet } from '../../lib/casino/bets.ts';
import {
  ERAS,
  ERA_MULTIPLIER,
  SIDE_LABEL,
  SIDE_MULTIPLIER,
  describeBet,
  spinWheel,
  wheelGradient,
  wheelNet,
  type Side,
  type WheelBet,
} from '../../lib/casino/roue.ts';
import type { GameProps } from './CasinoTable.tsx';
import { BetPicker } from './Chips.tsx';
import { useReveal } from './useReveal.ts';

const SIDES: readonly Side[] = ['hier', 'demain'];
const GRADIENT = wheelGradient();

function sameBet(a: WheelBet, b: WheelBet): boolean {
  return describeBet(a) === describeBet(b);
}

/** "Roue du temps": bet on a decade (x4) or on yesterday / tomorrow (x2), then spin. */
export function WheelGame({ tokens, rng, credit, say }: GameProps) {
  const [target, setTarget] = useState<WheelBet>({ kind: 'side', side: 'hier' });
  const [bet, setBet] = useState(() => defaultBet(tokens));
  const [rotation, setRotation] = useState(0);
  const { spinning, reveal } = useReveal();
  const amount = Math.min(bet, tokens);

  const spin = () => {
    const result = spinWheel(rng, INVENTIONS);
    const net = wheelNet(target, amount, result);
    // The bet leaves the table now; winnings come back when the wheel stops.
    credit(-amount);
    setRotation((current) => current - (current % 360) + result.angle);
    say('Les jeux sont faits, rien ne va plus…', 'think');
    reveal(() => {
      credit(net + amount);
      say(
        `${result.era.id} : « ${result.invention.title} » (${result.invention.year}). ${net > 0 ? 'Gagné' : 'Perdu'}, ${formatNet(net)}.`,
        net > 0 ? 'win' : 'lose',
        net,
      );
    });
  };

  const choice = (option: WheelBet, label: string, multiplier: number, color?: string) => (
    <button
      key={label}
      type="button"
      className="wheel-bet"
      aria-pressed={sameBet(target, option)}
      style={color ? ({ ['--era-color' as string]: color } as CSSProperties) : undefined}
      onClick={() => setTarget(option)}
    >
      {label} <small>x{multiplier}</small>
    </button>
  );

  return (
    <div className="casino-game wheel-game">
      <div className="wheel" aria-hidden="true">
        <span className="wheel__pointer" />
        <div
          className={`wheel__disc${spinning ? ' wheel__disc--spinning' : ''}`}
          style={{ background: GRADIENT, transform: `rotate(${rotation}deg)` }}
        >
          {ERAS.map((era, index) => (
            <span
              key={era.id}
              className="wheel__label"
              style={{ transform: `rotate(${index * 90 + 45}deg) translateY(-3.2rem)` }}
            >
              {era.from}
            </span>
          ))}
        </div>
      </div>
      <fieldset className="wheel-bets" disabled={spinning}>
        <legend>Ta case</legend>
        {ERAS.map((era) => choice({ kind: 'era', era: era.id }, era.id, ERA_MULTIPLIER, era.color))}
        {SIDES.map((side) => choice({ kind: 'side', side }, SIDE_LABEL[side], SIDE_MULTIPLIER))}
      </fieldset>
      <BetPicker bet={amount} tokens={tokens} onChange={setBet} disabled={spinning} />
      <p className="actions casino-game__choices">
        <button
          type="button"
          className="big-button"
          onClick={spin}
          disabled={spinning || !isValidBet(tokens, amount)}
        >
          Lancer la roue sur {describeBet(target)}
        </button>
      </p>
    </div>
  );
}
