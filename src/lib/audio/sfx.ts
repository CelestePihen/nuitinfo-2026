/**
 * 8-bit sound effects, synthesized by the browser (Web Audio): no audio file, nothing to license.
 * Each sound is a short list of square / triangle / sawtooth notes.
 */
export type Wave = 'square' | 'triangle' | 'sawtooth';

export interface Note {
  /** Hz; 0 is a rest. */
  readonly freq: number;
  readonly ms: number;
  /** End frequency, for a sweep. */
  readonly to?: number;
  readonly wave?: Wave;
}

export type SoundId =
  'select' | 'door' | 'scanner' | 'bonus' | 'win' | 'lose' | 'chip' | 'jackpot' | 'error';

const C5 = 523;
const E5 = 659;
const G5 = 784;
const C6 = 1047;

export const SOUNDS: Readonly<Record<SoundId, readonly Note[]>> = {
  select: [{ freq: 880, ms: 45 }],
  door: [
    { freq: 392, ms: 60 },
    { freq: C5, ms: 90 },
  ],
  scanner: [{ freq: 1400, to: 110, ms: 260, wave: 'sawtooth' }],
  bonus: [
    { freq: C5, ms: 70 },
    { freq: E5, ms: 70 },
    { freq: G5, ms: 70 },
    { freq: C6, ms: 160 },
  ],
  win: [
    { freq: G5, ms: 90 },
    { freq: C6, ms: 220 },
  ],
  lose: [
    { freq: G5, ms: 130, wave: 'triangle' },
    { freq: E5, ms: 130, wave: 'triangle' },
    { freq: C5, ms: 320, wave: 'triangle' },
  ],
  chip: [
    { freq: 1568, ms: 25 },
    { freq: 2093, ms: 35 },
  ],
  jackpot: [
    { freq: C5, ms: 60 },
    { freq: E5, ms: 60 },
    { freq: G5, ms: 60 },
    { freq: C6, ms: 60 },
    { freq: G5, ms: 60 },
    { freq: C6, ms: 280 },
  ],
  error: [
    { freq: 196, ms: 90 },
    { freq: 0, ms: 40 },
    { freq: 147, ms: 160 },
  ],
};

export interface Tone {
  readonly freq: number;
  readonly to: number;
  readonly wave: Wave;
  /** Start and end, in seconds on the audio clock. */
  readonly at: number;
  readonly end: number;
}

/** Places the notes one after the other from `start` (seconds); rests take time but make no tone. */
export function scheduleNotes(notes: readonly Note[], start: number): Tone[] {
  const tones: Tone[] = [];
  let at = start;
  for (const note of notes) {
    const end = at + note.ms / 1000;
    if (note.freq > 0) {
      tones.push({
        freq: note.freq,
        to: note.to ?? note.freq,
        wave: note.wave ?? 'square',
        at,
        end,
      });
    }
    at = end;
  }
  return tones;
}

/** Quiet: square waves are loud. */
const VOLUME = 0.06;

/** The part of the Web Audio API we use (a fake one in tests). */
export type SoundContext = Pick<
  AudioContext,
  'currentTime' | 'state' | 'resume' | 'createOscillator' | 'createGain' | 'destination'
>;

/** Plays the effects on one lazily created context; does nothing while turned off. */
export function createSynth(createContext: () => SoundContext | null) {
  let context: SoundContext | null = null;
  let enabled = true;
  return {
    setEnabled(value: boolean): void {
      enabled = value;
    },
    /** Returns false when nothing was played (turned off, or no Web Audio). */
    play(id: SoundId): boolean {
      if (!enabled) return false;
      context ??= createContext();
      if (!context) return false;
      if (context.state === 'suspended') void context.resume().catch(() => undefined);
      for (const tone of scheduleNotes(SOUNDS[id], context.currentTime)) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = tone.wave;
        oscillator.frequency.setValueAtTime(tone.freq, tone.at);
        if (tone.to !== tone.freq) oscillator.frequency.linearRampToValueAtTime(tone.to, tone.end);
        gain.gain.setValueAtTime(VOLUME, tone.at);
        gain.gain.linearRampToValueAtTime(0, tone.end);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(tone.at);
        oscillator.stop(tone.end);
      }
      return true;
    },
  };
}

function browserContext(): SoundContext | null {
  const Context = globalThis.AudioContext as typeof AudioContext | undefined;
  return Context ? new Context() : null;
}

/** The site's effects player. */
export const sounds = createSynth(browserContext);
