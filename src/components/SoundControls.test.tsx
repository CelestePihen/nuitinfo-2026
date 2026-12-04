// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Track } from '../lib/audio/playlist.ts';
import { DEFAULT_SOUND, type SoundPreferences } from '../lib/audio/preferences.ts';
import { SoundControls, TRACK_GAP_MS } from './SoundControls.tsx';

const TRACKS: readonly Track[] = [
  { id: 'a', title: 'Alpha', album: 'A', src: '/music/a.mp3' },
  { id: 'b', title: 'Bravo', album: 'B', src: '/music/b.mp3' },
];

function Harness({ active = true }: { readonly active?: boolean }) {
  const [preferences, setPreferences] = useState<SoundPreferences>(DEFAULT_SOUND);
  return (
    <SoundControls
      active={active}
      preferences={preferences}
      onChange={setPreferences}
      tracks={TRACKS}
      seed={3}
    />
  );
}

const nowPlaying = () => screen.getByText(/♪/).textContent ?? '';

describe('SoundControls', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('joue un morceau crédité, puis un autre après un silence', () => {
    vi.useFakeTimers();
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const { container } = render(<Harness />);
    expect(play).toHaveBeenCalled();
    const first = nowPlaying();
    expect(first).toMatch(/Purrple Cat \(CC BY 4\.0\)/);

    fireEvent.ended(container.querySelector('audio') as HTMLAudioElement);
    expect(screen.queryByText(/♪/)).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(TRACK_GAP_MS));
    expect(nowPlaying()).not.toBe(first);
  });

  it('coupe et remet la musique et les bruitages', () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause');
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Couper la musique' }));
    expect(pause).toHaveBeenCalled();
    expect(screen.queryByText(/♪/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remettre la musique' }));
    expect(screen.getByText(/♪/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Couper les bruitages' }));
    expect(screen.getByRole('button', { name: 'Remettre les bruitages' })).toBeInTheDocument();
  });

  it('se tait pendant le pitch', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play');
    render(<Harness active={false} />);
    expect(play).not.toHaveBeenCalled();
    expect(screen.queryByText(/♪/)).not.toBeInTheDocument();
  });

  it('attend un geste du visiteur si le navigateur bloque le son, et suit l’onglet caché', async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValueOnce(new Error('bloqué'))
      .mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause');
    render(<Harness />);
    await act(async () => {});
    fireEvent.keyDown(window, { key: 'a' });
    expect(play).toHaveBeenCalledTimes(2);

    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(pause).toHaveBeenCalled();
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(play).toHaveBeenCalledTimes(3);
  });
});
