import { useCallback, useState } from 'react';
import { ChipStack } from '../../components/casino/Chips.tsx';
import { Croupier, type Mood } from '../../components/casino/Croupier.tsx';
import { EarlierLaterGame } from '../../components/casino/EarlierLaterGame.tsx';
import { RealOrFutureGame } from '../../components/casino/RealOrFutureGame.tsx';
import { SlotGame } from '../../components/casino/SlotGame.tsx';
import { useWallet } from '../../components/casino/useWallet.ts';
import { WheelGame } from '../../components/casino/WheelGame.tsx';
import { sounds } from '../../lib/audio/sfx.ts';
import { moodSound } from '../../lib/audio/triggers.ts';
import { formatNet } from '../../lib/casino/bets.ts';
import { LOAN, borrow, isBroke } from '../../lib/casino/wallet.ts';
import { mascotBus } from '../../lib/mascot/bus.ts';
import { createRng, randomSeed } from '../../lib/random.ts';

export type GameId = 'reel' | 'ordre' | 'roue' | 'machine';

/** The four tables: name and the rule in one line (simple games, explained up front). */
export const TABLES: readonly {
  readonly id: GameId;
  readonly name: string;
  readonly rule: string;
}[] = [
  { id: 'reel', name: 'Réel ou futur ?', rule: 'Déjà arrivé ou pas encore ? Série = gains x3.' },
  {
    id: 'ordre',
    name: 'Plus tôt ou plus tard ?',
    rule: 'L’œuvre suivante est-elle plus ancienne ?',
  },
  { id: 'roue', name: 'Roue du temps', rule: 'Une décennie x4, hier ou demain x2.' },
  { id: 'machine', name: 'Machine à souvenirs', rule: 'Trois 2046 = x20. Pure chance.' },
];

/** Mnémo cheers from this many tokens won in one round. */
const BIG_WIN = 50;

const WELCOME = 'Bienvenue au Grand Casino du Temps. Choisis une table, mise tes jetons.';

/** Grand Time Casino (CGI challenge): four simple games, one wallet, an AI dealer. Play tokens only. */
export function CasinoPage({ seed }: { readonly seed?: number }) {
  const { wallet, credit, setWallet } = useWallet();
  const [rng] = useState(() => createRng(seed ?? randomSeed()));
  const [table, setTable] = useState<GameId>('reel');
  const [bubble, setBubble] = useState<{ message: string; mood: Mood }>({
    message: WELCOME,
    mood: 'idle',
  });

  const say = useCallback((message: string, mood: Mood, net = 0) => {
    setBubble({ message, mood });
    const sound = moodSound(mood);
    if (sound) sounds.play(sound);
    if (net >= BIG_WIN)
      mascotBus.emit({ type: 'success', message: `${formatNet(net)} au casino.` });
  }, []);

  const borrowFromMnemo = () => {
    setWallet(borrow(wallet));
    say(`Mnémo te prête ${LOAN} jetons. Joue malin cette fois.`, 'idle');
    mascotBus.emit({
      type: 'easterEgg',
      message: `Je t’avance ${LOAN} jetons. Pas un mot au croupier.`,
    });
  };

  const game = { tokens: wallet.tokens, rng, credit, say };
  const current = TABLES.find((option) => option.id === table) ?? (TABLES[0] as (typeof TABLES)[0]);

  return (
    <div className="casino">
      <div className="casino__head">
        <section className="casino__purse" aria-label="Ta bourse">
          <ChipStack tokens={wallet.tokens} />
          <p>
            <strong className="casino__tokens">{wallet.tokens}</strong> jetons
            {wallet.loans > 0 && (
              <span className="fineprint"> · prêts de Mnémo : {wallet.loans}</span>
            )}
          </p>
        </section>

        <Croupier message={bubble.message} mood={bubble.mood} />
      </div>

      <nav className="casino__tables" aria-label="Tables de jeu">
        {TABLES.map((option) => (
          <button
            key={option.id}
            type="button"
            className="casino__table"
            aria-pressed={table === option.id}
            onClick={() => {
              setTable(option.id);
              say(option.rule, 'idle');
            }}
          >
            {option.name}
          </button>
        ))}
      </nav>
      <p className="casino__rule">{current.rule}</p>

      <section className="casino__felt" aria-label={current.name}>
        {isBroke(wallet) ? (
          <div className="casino__broke">
            <p className="big">Rien ne va plus.</p>
            <p>Plus un jeton en poche. Mnémo peut t’en prêter {LOAN}.</p>
            <button type="button" className="big-button" onClick={borrowFromMnemo}>
              Emprunter {LOAN} jetons à Mnémo
            </button>
          </div>
        ) : (
          <>
            {table === 'reel' && <RealOrFutureGame {...game} />}
            {table === 'ordre' && <EarlierLaterGame {...game} />}
            {table === 'roue' && <WheelGame {...game} />}
            {table === 'machine' && <SlotGame {...game} />}
          </>
        )}
      </section>

      <p className="fineprint">
        Jetons fictifs, aucun argent réel. Ta bourse reste dans ton navigateur.
      </p>
    </div>
  );
}
