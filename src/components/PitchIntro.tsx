import { useEffect, useRef, useState } from 'react';
import {
  cueIndexAt,
  formatClock,
  loadSkipPitch,
  saveSkipPitch,
  type PitchScript,
} from '../lib/pitch/pitch.ts';
import { browserStorage } from '../lib/storage.ts';

const TICK_SECONDS = 0.25;

export interface PitchIntroProps {
  readonly script: PitchScript;
  readonly onDone: () => void;
}

/**
 * Site intro: the SI4P pitch as a talking comic. Captions are always shown (sound is never
 * required), it can be paused (WCAG 2.2.2) and skipped at any time with Échap.
 */
export function PitchIntro({ script, onDone }: PitchIntroProps) {
  const [phase, setPhase] = useState<'title' | 'playing' | 'paused'>('title');
  const [elapsed, setElapsed] = useState(0);
  const [skip, setSkip] = useState(() => loadSkipPitch(browserStorage()));
  const audioRef = useRef<HTMLAudioElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    startRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  // No voice-over yet: the captions play on their own clock.
  useEffect(() => {
    if (phase !== 'playing' || script.audio) return undefined;
    const timer = window.setInterval(
      () => setElapsed((seconds) => seconds + TICK_SECONDS),
      TICK_SECONDS * 1000,
    );
    return () => window.clearInterval(timer);
  }, [phase, script.audio]);

  useEffect(() => {
    if (elapsed >= script.duration) onDone();
  }, [elapsed, script.duration, onDone]);

  const play = () => {
    setPhase('playing');
    audioRef.current?.play()?.catch(() => setPhase('paused'));
  };
  const pause = () => {
    setPhase('paused');
    audioRef.current?.pause();
  };
  const cue = script.cues[cueIndexAt(script, elapsed)];

  return (
    <section className="intro" aria-label="Pitch du musée">
      {script.audio && (
        <audio
          ref={audioRef}
          src={script.audio.src}
          preload="auto"
          onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
          onEnded={onDone}
        >
          <track
            kind="captions"
            src={script.audio.captions}
            srcLang="fr"
            label="Français"
            default
          />
        </audio>
      )}
      {phase === 'title' || !cue ? (
        <div className="intro__title">
          <h2>Musée 2046</h2>
          <p>Tes souvenirs du futur s’effacent.</p>
          <button ref={startRef} type="button" className="intro__start" onClick={play}>
            Lancer le pitch
          </button>
          <p className="blink" aria-hidden="true">
            Appuie sur Entrée
          </p>
        </div>
      ) : (
        <figure className="intro__comic">
          <img src={cue.panel} alt={cue.alt} width={320} height={180} />
          <figcaption aria-live="polite">{cue.text}</figcaption>
        </figure>
      )}
      <div className="intro__controls">
        {phase !== 'title' && (
          <>
            <button type="button" onClick={phase === 'playing' ? pause : play}>
              {phase === 'playing' ? 'Pause' : 'Reprendre'}
            </button>
            <progress value={elapsed} max={script.duration} aria-label="Avancement du pitch" />
            <span className="intro__clock">
              {formatClock(elapsed)} / {formatClock(script.duration)}
            </span>
          </>
        )}
        <button type="button" onClick={onDone}>
          Passer <kbd>Échap</kbd>
        </button>
        <label>
          <input
            type="checkbox"
            checked={skip}
            onChange={(event) => {
              setSkip(event.target.checked);
              saveSkipPitch(browserStorage(), event.target.checked);
            }}
          />{' '}
          Ne plus afficher
        </label>
        {script.draft && <span className="intro__draft">Version provisoire</span>}
      </div>
    </section>
  );
}
