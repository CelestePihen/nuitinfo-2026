import { useEffect, useRef, useState } from 'react';
import { MUSIC_ARTIST, MUSIC_LICENSE, TRACKS } from '../content/music.ts';
import { EMPTY_PLAYLIST, nextTrack, type Playlist, type Track } from '../lib/audio/playlist.ts';
import type { SoundPreferences } from '../lib/audio/preferences.ts';
import { createRng, randomSeed } from '../lib/random.ts';

/** Silence between two tracks. */
export const TRACK_GAP_MS = 4000;
/** Background music stays discreet. */
const MUSIC_VOLUME = 0.35;

interface SoundControlsProps {
  /** false during the pitch: it has its own soundtrack. */
  readonly active: boolean;
  readonly preferences: SoundPreferences;
  readonly onChange: (preferences: SoundPreferences) => void;
  readonly tracks?: readonly Track[];
  readonly seed?: number;
}

/**
 * Background music (a shuffled loop over every track, never the same twice in a row) and the
 * buttons to turn music and sound effects off. Shows the credit of the track playing (CC BY).
 */
export function SoundControls({
  active,
  preferences,
  onChange,
  tracks = TRACKS,
  seed,
}: SoundControlsProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [rng] = useState(() => createRng(seed ?? randomSeed()));
  const [playlist, setPlaylist] = useState<Playlist>(() => nextTrack(rng, tracks, EMPTY_PLAYLIST));
  const [between, setBetween] = useState(false);
  const track = playlist.current;
  const playing = active && preferences.music && !between && track !== null;
  const src = track?.src;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return undefined;
    if (!playing) {
      audio.pause();
      return undefined;
    }
    audio.volume = MUSIC_VOLUME;
    // Browsers block sound until the visitor interacts: try again on the first gesture.
    function retry() {
      start();
    }
    function start() {
      audio?.play()?.catch(() => {
        window.addEventListener('pointerdown', retry, { once: true });
        window.addEventListener('keydown', retry, { once: true });
      });
    }
    function onVisibility() {
      if (document.hidden) audio?.pause();
      else start();
    }
    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', retry);
      window.removeEventListener('keydown', retry);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [playing, src]);

  useEffect(() => {
    if (!between) return undefined;
    const timer = window.setTimeout(() => {
      setPlaylist((current) => nextTrack(rng, tracks, current));
      setBetween(false);
    }, TRACK_GAP_MS);
    return () => window.clearTimeout(timer);
  }, [between, rng, tracks]);

  return (
    <div className="sound">
      {track && (
        // oxlint-disable-next-line jsx-a11y/media-has-caption -- instrumental music: no words to caption
        <audio ref={audioRef} src={track.src} preload="none" onEnded={() => setBetween(true)} />
      )}
      <button type="button" onClick={() => onChange({ ...preferences, music: !preferences.music })}>
        {preferences.music ? 'Couper la musique' : 'Remettre la musique'}
      </button>
      <button
        type="button"
        onClick={() => onChange({ ...preferences, effects: !preferences.effects })}
      >
        {preferences.effects ? 'Couper les bruitages' : 'Remettre les bruitages'}
      </button>
      {playing && (
        <p className="sound__now">
          ♪ {track.title}, {MUSIC_ARTIST} ({MUSIC_LICENSE})
        </p>
      )}
    </div>
  );
}
