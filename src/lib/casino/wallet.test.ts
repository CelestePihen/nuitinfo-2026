import { describe, expect, it, vi } from 'vitest';
import { memoryStorage } from '../../test/storage.ts';
import {
  LOAN,
  MAX_TOKENS,
  NEW_WALLET,
  STARTING_TOKENS,
  WALLET_KEY,
  borrow,
  createWalletStore,
  isBroke,
  loadWallet,
  saveWallet,
  settle,
} from './wallet.ts';

describe('bourse de jetons', () => {
  it('commence à 100 jetons et relit une bourse enregistrée', () => {
    const storage = memoryStorage();
    expect(loadWallet(storage)).toEqual(NEW_WALLET);
    expect(NEW_WALLET.tokens).toBe(STARTING_TOKENS);
    expect(saveWallet(storage, { tokens: 42, loans: 1 })).toBe(true);
    expect(loadWallet(storage)).toEqual({ tokens: 42, loans: 1 });
    expect(saveWallet(null, NEW_WALLET)).toBe(false);
  });

  it('ignore une bourse corrompue ou trichée', () => {
    const storage = memoryStorage();
    storage.setItem(WALLET_KEY, JSON.stringify({ tokens: -5 }));
    expect(loadWallet(storage)).toEqual(NEW_WALLET);
    storage.setItem(WALLET_KEY, JSON.stringify({ tokens: MAX_TOKENS + 1 }));
    expect(loadWallet(storage)).toEqual(NEW_WALLET);
    storage.setItem(WALLET_KEY, JSON.stringify({ tokens: 12, loans: 'beaucoup' }));
    expect(loadWallet(storage)).toEqual({ tokens: 12, loans: 0 });
    expect(loadWallet(null)).toEqual(NEW_WALLET);
  });

  it('encaisse gains et pertes sans passer sous zéro', () => {
    expect(settle(NEW_WALLET, 25).tokens).toBe(125);
    expect(settle(NEW_WALLET, -500).tokens).toBe(0);
    expect(settle({ tokens: MAX_TOKENS - 1, loans: 0 }, 10).tokens).toBe(MAX_TOKENS);
    expect(settle(NEW_WALLET, 0)).toBe(NEW_WALLET);
  });

  it('ne prête qu’aux joueurs à sec', () => {
    expect(borrow(NEW_WALLET)).toBe(NEW_WALLET);
    const broke = { tokens: 0, loans: 0 };
    expect(isBroke(broke)).toBe(true);
    expect(borrow(broke)).toEqual({ tokens: LOAN, loans: 1 });
  });

  it('partage le solde entre le casino et le HUD, et l’enregistre', () => {
    const storage = memoryStorage();
    const store = createWalletStore(storage);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.set(settle(store.get(), 10));
    expect(listener).toHaveBeenCalledWith({ tokens: 110, loans: 0 });
    expect(loadWallet(storage).tokens).toBe(110);
    store.set(store.get());
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    store.set(settle(store.get(), 1));
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
