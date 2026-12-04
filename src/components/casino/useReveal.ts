import { useCallback, useEffect, useRef, useState } from 'react';

/** How long the wheel and the reels spin before the result shows. */
export const SPIN_MS = 1600;

/** No spin delay when the visitor asked for reduced motion (or the browser cannot tell). */
export function revealDelay(): number {
  const query = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  return query && !query.matches ? SPIN_MS : 0;
}

/**
 * Runs `action` once the spin animation is over. If the panel closes mid-spin,
 * the pending action runs at once: a result is never lost.
 */
export function useReveal() {
  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; action: () => void } | null>(null);
  const [spinning, setSpinning] = useState(false);

  const flush = useCallback(() => {
    const current = pending.current;
    if (!current) return;
    pending.current = null;
    clearTimeout(current.timer);
    current.action();
  }, []);

  const reveal = useCallback(
    (action: () => void) => {
      flush();
      const delay = revealDelay();
      if (delay === 0) {
        action();
        return;
      }
      setSpinning(true);
      const done = () => {
        setSpinning(false);
        action();
      };
      pending.current = { timer: setTimeout(() => flush(), delay), action: done };
    },
    [flush],
  );

  useEffect(() => flush, [flush]);

  return { spinning, reveal };
}
