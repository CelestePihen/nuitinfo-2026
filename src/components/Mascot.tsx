import { useCallback, useEffect, useState } from 'react';
import { reactTo, type MascotEvent } from '../lib/mascot/brain.ts';
import { mascotBus } from '../lib/mascot/bus.ts';
import {
  browserStorage,
  loadPreferences,
  savePreferences,
  type MascotPreferences,
  type Verbosity,
} from '../lib/mascot/preferences.ts';
import { MnemoSprite } from './MnemoSprite.tsx';

export const IDLE_DELAY_MS = 30_000;
const VERBOSITY_LABELS = ['discret', 'normal', 'bavard'] as const;
const ACTIVITY_EVENTS = ['keydown', 'pointerdown', 'pointermove', 'wheel'] as const;

/** Mnémo, a holographic guide from 2046 (CESI challenge). Reacts to events sent on the bus. */
export function Mascot() {
  const [preferences, setPreferences] = useState<MascotPreferences>(() =>
    loadPreferences(browserStorage()),
  );
  const [message, setMessage] = useState<string | null>(null);

  const update = useCallback((patch: Partial<MascotPreferences>) => {
    setPreferences((current) => {
      const next = { ...current, ...patch };
      savePreferences(browserStorage(), next);
      return next;
    });
  }, []);

  const handle = useCallback(
    (event: MascotEvent) => {
      const summoned = event.type === 'summon';
      if (summoned) update({ enabled: true, minimized: false });
      const text = reactTo(event, summoned ? { ...preferences, enabled: true } : preferences);
      if (text) setMessage(text);
    },
    [preferences, update],
  );

  useEffect(() => mascotBus.subscribe(handle), [handle]);

  useEffect(() => {
    const idle = () => handle({ type: 'idle', seconds: IDLE_DELAY_MS / 1000 });
    let timer = window.setTimeout(idle, IDLE_DELAY_MS);
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(idle, IDLE_DELAY_MS);
    };
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, reset, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, reset));
    };
  }, [handle]);

  if (!preferences.enabled) {
    return (
      <button
        type="button"
        className="mascot mascot--off"
        onClick={() => update({ enabled: true, minimized: false })}
      >
        <MnemoSprite /> Rappeler Mnémo
      </button>
    );
  }

  return (
    <aside className="mascot hud-box" aria-label="Mnémo, guide du musée">
      <div className="mascot__header">
        <MnemoSprite />
        <strong>Mnémo</strong>
        <button
          type="button"
          onClick={() => update({ minimized: !preferences.minimized })}
          aria-expanded={!preferences.minimized}
        >
          {preferences.minimized ? 'Déplier' : 'Réduire'}
        </button>
        <button type="button" onClick={() => update({ enabled: false })}>
          Couper Mnémo
        </button>
      </div>
      {!preferences.minimized && (
        <>
          <output className="mascot__message" aria-live="polite">
            {message ?? 'Je reste discret.'}
          </output>
          <div className="mascot__settings">
            <label>
              Bavardage : {VERBOSITY_LABELS[preferences.verbosity]}
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                value={preferences.verbosity}
                aria-valuetext={VERBOSITY_LABELS[preferences.verbosity]}
                onChange={(event) => update({ verbosity: Number(event.target.value) as Verbosity })}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.clippyMode}
                onChange={(event) => update({ clippyMode: event.target.checked })}
              />{' '}
              Mode trombone
            </label>
          </div>
        </>
      )}
    </aside>
  );
}
