import type { MascotEvent } from './brain.ts';

type Listener = (event: MascotEvent) => void;

/** Tiny event bus: any component can report an error or a success to Mnémo. */
export function createMascotBus() {
  const listeners = new Set<Listener>();
  return {
    emit(event: MascotEvent): void {
      listeners.forEach((listener) => listener(event));
    },
    subscribe(listener: Listener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export const mascotBus = createMascotBus();
