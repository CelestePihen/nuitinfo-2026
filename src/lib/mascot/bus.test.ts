import { describe, expect, it, vi } from 'vitest';
import { createMascotBus } from './bus.ts';

describe('bus de la mascotte', () => {
  it('diffuse aux abonnés jusqu’au désabonnement', () => {
    const bus = createMascotBus();
    const listener = vi.fn();
    const unsubscribe = bus.subscribe(listener);
    bus.emit({ type: 'success', message: 'ok' });
    unsubscribe();
    bus.emit({ type: 'success', message: 'encore' });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
