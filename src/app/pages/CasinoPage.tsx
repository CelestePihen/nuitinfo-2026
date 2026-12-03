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

/** Time Casino: "Past or Future?" with an AI dealer (CGI challenge). Play tokens only. */
export function CasinoPage({ seed }: { readonly seed?: number }) {
  const [casino, setCasino] = useState<CasinoState>(() =>
    drawCard(createCasino(INVENTIONS, createRng(seed ?? randomSeed()))),
  );
  const [bet, setBet] = useState(10);
  const [result, setResult] = useState<string | null>(null);
  const [croupier, setCroupier] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const card = casino.current;

  const play = (guess: Guess) => {
    if (!card || !isValidBet(casino, bet)) return;
    const outcome = placeBet(casino, guess, bet);
    const answer = card.status === 'projection' ? 'un souvenir du futur' : 'déjà accompli';
    setResult(
      `${outcome.won ? 'Gagné' : 'Perdu'} (${outcome.payout > 0 ? '+' : ''}${outcome.payout} jetons) : « ${card.title} » est ${answer} (${card.year}).`,
    );
    if (outcome.won)
      mascotBus.emit({ type: 'success', message: `${outcome.payout} jetons gagnés.` });
    setCroupier(null);
    setCasino(drawCard(outcome.state));
  };

  const ask = async (mode: 'hint' | 'bluff') => {
    if (!card) return;
    setLoading(true);
    try {
      setCroupier((await askCroupier(card.id, mode)).text);
    } catch {
      setCroupier('Le croupier est en pause (IA indisponible). Fiez-vous à votre instinct !');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1>Casino du Temps : Vrai ou Futur ?</h1>
      <p>
        Jetons : <strong>{casino.tokens}</strong> — série : {casino.streak} — manche{' '}
        {casino.round + 1}. Aucun argent réel : les jetons n’ont aucune valeur.
      </p>
      {card && !isBankrupt(casino) ? (
        <article
          className="card"
          style={{ ['--room-color' as string]: getRoom(card.roomId)?.color ?? '' }}
        >
          <h2>{card.title}</h2>
          <p>{card.description}</p>
          <p>
            <small>{getRoom(card.roomId)?.name}</small>
          </p>
          <label htmlFor="mise">Mise</label>{' '}
          <input
            id="mise"
            type="number"
            min={1}
            max={casino.tokens}
            value={bet}
            onChange={(event) => setBet(Number(event.target.value))}
          />
          <div className="hud">
            <button type="button" onClick={() => play('past')} disabled={!isValidBet(casino, bet)}>
              Déjà accompli
            </button>
            <button
              type="button"
              onClick={() => play('future')}
              disabled={!isValidBet(casino, bet)}
            >
              Souvenir du futur
            </button>
            <button type="button" onClick={() => void ask('hint')} disabled={loading}>
              Indice du croupier
            </button>
            <button type="button" onClick={() => void ask('bluff')} disabled={loading}>
              Le croupier bluffe ?
            </button>
          </div>
          <output aria-live="polite">{loading ? 'Le croupier réfléchit…' : croupier}</output>
        </article>
      ) : (
        <p>Rien ne va plus ! La partie est terminée. Rechargez la page pour rejouer.</p>
      )}
      <output aria-live="polite">{result}</output>
    </>
  );
}
