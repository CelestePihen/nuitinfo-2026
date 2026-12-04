import { sounds } from '../../lib/audio/sfx.ts';
import { BET_CHIPS, addChip, chipPiles } from '../../lib/casino/bets.ts';

/** The wallet drawn as piles of casino chips (100, 25, 5, 1). Decorative: the amount is written next to it. */
export function ChipStack({ tokens }: { readonly tokens: number }) {
  const piles = chipPiles(tokens);
  return (
    <div className="chip-stack" aria-hidden="true" data-tokens={tokens}>
      {piles.map((pile) => (
        <span key={pile.value} className="chip-pile" title={`${pile.count} × ${pile.value}`}>
          {Array.from({ length: pile.shown }, (_, index) => (
            <span key={index} className={`chip chip--${pile.value}`} />
          ))}
        </span>
      ))}
    </div>
  );
}

export interface BetPickerProps {
  readonly bet: number;
  readonly tokens: number;
  readonly onChange: (bet: number) => void;
  readonly disabled?: boolean;
}

/** Builds a bet by clicking chips: no typing, no invalid amount. */
export function BetPicker({ bet, tokens, onChange, disabled = false }: BetPickerProps) {
  return (
    <fieldset className="bet" disabled={disabled}>
      <legend>
        Mise : <strong className="bet__amount">{bet}</strong>
      </legend>
      <div className="bet__chips">
        {BET_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            className={`chip-button chip--${chip}`}
            aria-label={`Ajouter ${chip} à la mise`}
            disabled={bet >= tokens}
            onClick={() => {
              sounds.play('chip');
              onChange(addChip(bet, chip, tokens));
            }}
          >
            {chip}
          </button>
        ))}
        <button type="button" onClick={() => onChange(tokens)} disabled={bet >= tokens}>
          Tapis
        </button>
        <button type="button" onClick={() => onChange(0)} disabled={bet === 0}>
          Effacer
        </button>
      </div>
    </fieldset>
  );
}
