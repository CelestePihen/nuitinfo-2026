import { useEffect, useRef, useState } from 'react';
import { cameraCss, frameCamera, pitchInsets, type Viewport } from '../lib/pitch/camera.ts';
import {
  cueIndexAt,
  formatClock,
  loadSkipPitch,
  pageOffsets,
  saveSkipPitch,
  shotFor,
  worldSize,
  type PitchScript,
} from '../lib/pitch/pitch.ts';
import { browserStorage } from '../lib/storage.ts';

const TICK_SECONDS = 0.25;

/** Size of an element, kept up to date (the window size when it cannot be measured). */
function useElementSize(element: HTMLElement | null): Viewport {
  const [size, setSize] = useState<Viewport>({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  useEffect(() => {
    if (!element) return undefined;
    const measure = () =>
      setSize({
        width: element.clientWidth || window.innerWidth,
        height: element.clientHeight || window.innerHeight,
      });
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return size;
}

export interface PitchIntroProps {
  readonly script: PitchScript;
  readonly onDone: () => void;
}

/**
 * Site intro: the SI4P pitch as a talking comic. The pages lie side by side and a camera glides
 * from panel to panel. Captions are always shown (sound is never required), it can be paused
 * (WCAG 2.2.2) and skipped at any time with Échap. It goes full screen when it starts, if it can.
 */
export function PitchIntro({ script, onDone }: PitchIntroProps) {
  const [phase, setPhase] = useState<'title' | 'playing' | 'paused'>('title');
  const [elapsed, setElapsed] = useState(0);
  const [skip, setSkip] = useState(() => loadSkipPitch(browserStorage()));
  const [fullscreen, setFullscreen] = useState(false);
  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const viewport = useElementSize(frame);
  const canFullscreen = document.fullscreenEnabled === true;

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

  // Full screen belongs to the pitch only: leave it when the pitch ends.
  useEffect(() => {
    const root = rootRef.current;
    const onChange = () => setFullscreen(root !== null && document.fullscreenElement === root);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      if (root && document.fullscreenElement === root)
        void document.exitFullscreen().catch(() => undefined);
    };
  }, []);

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

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else void rootRef.current?.requestFullscreen().catch(() => undefined);
  };
  const play = () => {
    if (phase === 'title' && canFullscreen && !document.fullscreenElement) toggleFullscreen();
    setPhase('playing');
    audioRef.current?.play()?.catch(() => setPhase('paused'));
  };
  const pause = () => {
    setPhase('paused');
    audioRef.current?.pause();
  };

  const cue = script.cues[cueIndexAt(script, elapsed)];
  const shot = cue ? shotFor(script, cue) : null;
  const offsets = pageOffsets(script.pages);
  const world = worldSize(script.pages);

  return (
    <section ref={rootRef} className="intro" aria-label="Pitch du musée">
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
      {phase === 'title' || !cue || !shot ? (
        <div className="intro__title">
          <h2>Musée 2046</h2>
          <p>Tes souvenirs du futur s’effacent.</p>
          <button ref={startRef} type="button" className="intro__start" onClick={play}>
            Lancer le pitch
          </button>
          <p className="blink" aria-hidden="true">
            Appuie sur Entrée
          </p>
          {script.audio && <p className="intro__credit">{script.audio.credit}</p>}
        </div>
      ) : (
        <figure ref={setFrame} className="intro__comic">
          <div
            className="intro__world"
            style={{
              width: world.width,
              height: world.height,
              transform: cameraCss(frameCamera(shot.rect, viewport, pitchInsets(viewport))),
            }}
          >
            {script.pages.map((page, i) => (
              <img
                key={page.src}
                src={page.src}
                alt=""
                width={page.width}
                height={page.height}
                style={{ left: offsets[i] }}
              />
            ))}
            <div
              className="intro__focus"
              style={{
                left: shot.rect.x,
                top: shot.rect.y,
                width: shot.rect.width,
                height: shot.rect.height,
              }}
            />
          </div>
          <p className="visually-hidden" aria-live="polite">
            {shot.alt}
          </p>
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
        {canFullscreen && (
          <button type="button" onClick={toggleFullscreen}>
            {fullscreen ? 'Quitter le plein écran' : 'Plein écran'}
          </button>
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
