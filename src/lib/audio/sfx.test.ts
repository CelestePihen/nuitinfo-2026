import { describe, expect, it, vi } from 'vitest';
import { SOUNDS, createSynth, scheduleNotes, type SoundContext } from './sfx.ts';

const param = () => ({ setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() });

/** Minimal fake of the Web Audio API: records the oscillators it creates. */
function fakeContext(state: AudioContextState = 'running') {
  const oscillators: { type: string; start: number; stop: number }[] = [];
  const resume = vi.fn(() => Promise.resolve());
  const context = {
    currentTime: 10,
    state,
    resume,
    destination: {},
    createGain: () => ({ gain: param(), connect: (node: unknown) => node }),
    createOscillator: () => {
      const record = { type: '', start: 0, stop: 0 };
      oscillators.push(record);
      return {
        frequency: param(),
        set type(value: string) {
          record.type = value;
        },
        connect: (node: unknown) => node,
        start: (at: number) => void (record.start = at),
        stop: (at: number) => void (record.stop = at),
      };
    },
  } as unknown as SoundContext;
  return { context, oscillators, resume };
}

describe('bruitages 8 bits', () => {
  it('enchaîne les notes, les silences comptent dans le temps', () => {
    const tones = scheduleNotes(SOUNDS.error, 2);
    expect(tones).toHaveLength(2);
    expect(tones[0]).toMatchObject({ freq: 196, to: 196, wave: 'square', at: 2 });
    expect(tones[1]?.at).toBeCloseTo(2.13);
    expect(scheduleNotes(SOUNDS.scanner, 0)[0]).toMatchObject({ to: 110, wave: 'sawtooth' });
  });

  it('chaque son est court (moins de 0,6 s)', () => {
    for (const notes of Object.values(SOUNDS)) {
      expect(notes.reduce((total, note) => total + note.ms, 0)).toBeLessThan(600);
    }
  });

  it('joue sur un contexte créé une seule fois, et se tait quand on le coupe', () => {
    const { context, oscillators, resume } = fakeContext('suspended');
    const create = vi.fn(() => context);
    const synth = createSynth(create);
    expect(synth.play('door')).toBe(true);
    expect(synth.play('chip')).toBe(true);
    expect(create).toHaveBeenCalledTimes(1);
    expect(resume).toHaveBeenCalled();
    expect(oscillators).toHaveLength(4);
    expect(oscillators[0]).toMatchObject({ type: 'square', start: 10 });
    synth.setEnabled(false);
    expect(synth.play('win')).toBe(false);
    expect(oscillators).toHaveLength(4);
  });

  it('ne fait rien sans Web Audio', () => {
    expect(createSynth(() => null).play('select')).toBe(false);
  });
});
