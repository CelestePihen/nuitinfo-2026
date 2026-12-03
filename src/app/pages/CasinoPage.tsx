import { useState } from 'react';
import { INVENTIONS } from '../../content/inventions.ts';
import { getRoom } from '../../content/rooms.ts';
import { askCroupier } from '../../lib/api.ts';
import {
  createCasino,
  drawCard,
  isBankrupt,
  isValidBet,
  placeBet,
  type CasinoState,
  type Guess,
} from '../../lib/casino/vrai-ou-futur.ts';
import { mascotBus } from '../../lib/mascot/bus.ts';
import { createRng, randomSeed } from '../../lib/random.ts';

function newTable(seed?: number): CasinoState {
  return drawCard(createCasino(INVENTIONS, createRng(seed ?? randomSeed())));
}

/** Time Casino: "Past or Future?" with an AI dealer (CGI challenge). Play tokens only. */
export function CasinoPage({ seed }: { readonly seed?: number }) {
  const [casino, setCasino] = useState<CasinoState>(() => newTable(seed));
  const [bet, setBet] = useState(10);
  const [result, setResult] = useState<string | null>(null);
  const [croupier, setCroupier] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const card = casino.current;
  const canBet = isValidBet(casino, bet);

  const play = (guess: Guess) => {
    if (!card || !canBet) return;
    const outcome = placeBet(casino, guess, bet);
    const answer = card.status === 'projection' ? 'futur' : 'passé';
    const gain = `${outcome.payout > 0 ? '+' : ''}${outcome.payout}`;
    setResult(
      `${outcome.won ? 'Gagné' : 'Perdu'}, ${gain} jetons. ${card.title} : ${answer} (${card.year}).`,
    );
    if (outcome.won) mascotBus.emit({ type: 'success', message: `${outcome.payout} jetons.` });
    setCroupier(null);
    setCasino(drawCard(outcome.state));
  };

  const ask = async (mode: 'hint' | 'bluff') => {
    if (!card) return;
    setLoading(true);
    try {
      setCroupier((await askCroupier(card.id, mode)).text);
    } catch {
      setCroupier('Croupier absent. Joue à l’instinct.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <dl className="stats">
        <div>
          <dt>Jetons</dt>
          <dd>{casino.tokens}</dd>
        </div>
        <div>
          <dt>Série</dt>
          <dd>{casino.streak}</dd>
        </div>
        <div>
          <dt>Manche</dt>
          <dd>{casino.round + 1}</dd>
        </div>
      </dl>
      {card && !isBankrupt(casino) ? (
        <article
          className="casino-card"
          style={{ ['--room-color' as string]: getRoom(card.roomId)?.color ?? '' }}
        >
          <p className="casino-card__room">{getRoom(card.roomId)?.name}</p>
          <h3>{card.title}</h3>
          <p>{card.description}</p>
          <p className="casino-card__question">Déjà arrivé, ou souvenir du futur ?</p>
          <div className="actions">
            <label htmlFor="mise">Mise</label>
            <input
              id="mise"
              type="number"
              min={1}
              max={casino.tokens}
              value={bet}
              onChange={(event) => setBet(Number(event.target.value))}
            />
            <button type="button" onClick={() => play('past')} disabled={!canBet}>
              Passé
            </button>
            <button type="button" onClick={() => play('future')} disabled={!canBet}>
              Futur
            </button>
          </div>
          <div className="actions">
            <button type="button" onClick={() => void ask('hint')} disabled={loading}>
              Indice
            </button>
            <button type="button" onClick={() => void ask('bluff')} disabled={loading}>
              Bluff
            </button>
          </div>
          <output aria-live="polite">{loading ? 'Le croupier réfléchit…' : croupier}</output>
        </article>
      ) : (
        <div>
          <p>Rien ne va plus. Plus de jetons.</p>
          <button
            type="button"
            onClick={() => {
              setCasino(newTable());
              setResult(null);
            }}
          >
            Rejouer
          </button>
        </div>
      )}
      <output aria-live="polite">{result}</output>
      <p className="fineprint">Jetons fictifs, aucun argent réel.</p>
    </>
  );
}
