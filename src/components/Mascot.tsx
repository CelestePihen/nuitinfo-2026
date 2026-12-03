import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { reactTo, type MascotEvent } from '../lib/mascot/brain.ts';
import { mascotBus } from '../lib/mascot/bus.ts';
import {
  browserStorage,
  loadPreferences,
  savePreferences,
  type MascotPreferences,
  type Verbosity,
} from '../lib/mascot/preferences.ts';

export const IDLE_DELAY_MS = 30_000;
const VERBOSITY_LABELS = ['discrète', 'normale', 'bavarde'] as const;
const ACTIVITY_EVENTS = ['keydown', 'pointerdown', 'pointermove', 'scroll'] as const;

/** Mnémo, a holographic guide from 2046 (CESI challenge). */
export function Mascot() {
  const [preferences, setPreferences] = useState<MascotPreferences>(() =>
    loadPreferences(browserStorage()),
  );
  // Message from an event (error, success, idle…), tied to the page where it happened.
  const [eventMessage, setEventMessage] = useState<{ text: string; path: string } | null>(null);
  const location = useLocation();
  const pageMessage = reactTo({ type: 'page', page: location.pathname }, preferences);
  const message = eventMessage?.path === location.pathname ? eventMessage.text : pageMessage;

  const update = useCallback((patch: Partial<MascotPreferences>) => {
    setPreferences((current) => {
      const next = { ...current, ...patch };
      savePreferences(browserStorage(), next);
      return next;
    });
  }, []);

  const handle = useCallback(
    (event: MascotEvent) => {
      const text = reactTo(event, preferences);
      if (text) setEventMessage({ text, path: location.pathname });
    },
    [preferences, location.pathname],
  );

  useEffect(() => mascotBus.subscribe(handle), [handle]);

  useEffect(() => {
    let timer = window.setTimeout(
      () => handle({ type: 'idle', seconds: IDLE_DELAY_MS / 1000 }),
      IDLE_DELAY_MS,
    );
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => handle({ type: 'idle', seconds: IDLE_DELAY_MS / 1000 }),
        IDLE_DELAY_MS,
      );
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
        className="mascot"
        onClick={() => update({ enabled: true, minimized: false })}
      >
        Rappeler Mnémo
      </button>
    );
  }

  return (
    <aside className="mascot" aria-label="Mnémo, guide du musée">
      <div className="mascot__header">
        <span className="mascot__avatar" aria-hidden="true">
          🛸
        </span>{' '}
        <strong>Mnémo</strong>
      </div>
      {!preferences.minimized && (
        <>
          <output aria-live="polite">
            {message ?? 'Je reste discret : réglez mon bavardage ci-dessous.'}
          </output>
          <div className="mascot__controls">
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
              Mode « trombone insistant »
            </label>
          </div>
        </>
      )}
      <div className="mascot__controls">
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
    </aside>
  );
}
