import { useCallback, useSyncExternalStore } from 'react';
import { settle, walletStore, type Wallet, type WalletStore } from '../../lib/casino/wallet.ts';

/** Live wallet (same balance everywhere) and a function to add a round's net result. */
export function useWallet(store: WalletStore = walletStore) {
  const wallet: Wallet = useSyncExternalStore(store.subscribe, store.get, store.get);
  const credit = useCallback((net: number) => store.set(settle(store.get(), net)), [store]);
  return { wallet, credit, setWallet: store.set };
}
