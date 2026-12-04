import { browserStorage, readJson, writeJson, type KeyValueStorage } from '../storage.ts';
import { MIN_BET } from './bets.ts';

/**
 * The player's purse of play tokens, shared by every casino game.
 * Kept in the browser only (explicit choice of the player, see docs/RGPD.md), never sent.
 */
export const WALLET_KEY = 'musee2046.casino.v1';
export const STARTING_TOKENS = 100;
/** Mnémo lends this much when the player is broke. */
export const LOAN = 50;
export const MAX_TOKENS = 999_999;

export interface Wallet {
  readonly tokens: number;
  /** Number of loans granted by Mnémo (shown, never paid back). */
  readonly loans: number;
}

export const NEW_WALLET: Wallet = { tokens: STARTING_TOKENS, loans: 0 };

function count(value: unknown, max: number): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max
    ? value
    : null;
}

export function loadWallet(storage: KeyValueStorage | null): Wallet {
  const saved = readJson(storage, WALLET_KEY);
  const tokens = count(saved?.tokens, MAX_TOKENS);
  if (tokens === null) return NEW_WALLET;
  return { tokens, loans: count(saved?.loans, MAX_TOKENS) ?? 0 };
}

export function saveWallet(storage: KeyValueStorage | null, wallet: Wallet): boolean {
  return writeJson(storage, WALLET_KEY, wallet);
}

/** Adds the net result of a round (negative when lost), within [0, MAX_TOKENS]. */
export function settle(wallet: Wallet, net: number): Wallet {
  const tokens = Math.max(0, Math.min(MAX_TOKENS, wallet.tokens + Math.trunc(net)));
  return tokens === wallet.tokens ? wallet : { ...wallet, tokens };
}

export function isBroke(wallet: Wallet): boolean {
  return wallet.tokens < MIN_BET;
}

/** Mnémo's loan: only when broke, so it cannot be farmed. */
export function borrow(wallet: Wallet): Wallet {
  if (!isBroke(wallet)) return wallet;
  return { tokens: wallet.tokens + LOAN, loans: wallet.loans + 1 };
}

type Listener = (wallet: Wallet) => void;

/** Observable wallet: the casino and the hall HUD always show the same balance. */
export function createWalletStore(storage: KeyValueStorage | null) {
  let wallet = loadWallet(storage);
  const listeners = new Set<Listener>();
  return {
    get: (): Wallet => wallet,
    set(next: Wallet): void {
      if (next === wallet) return;
      wallet = next;
      saveWallet(storage, wallet);
      listeners.forEach((listener) => listener(wallet));
    },
    subscribe(listener: Listener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type WalletStore = ReturnType<typeof createWalletStore>;

/** The visitor's wallet, shared by the casino panel and the hall HUD. */
export const walletStore = createWalletStore(browserStorage());
