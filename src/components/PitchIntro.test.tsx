// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PITCH } from '../content/pitch.ts';
import { PITCH_STORAGE_KEY, type PitchScript } from '../lib/pitch/pitch.ts';
import { PitchIntro } from './PitchIntro.tsx';

const SHORT: PitchScript = {
  duration: 2,
  audio: null,
  draft: false,
  cues: [
    { start: 0, panel: '/a.svg', alt: 'Case A', text: 'Première réplique' },
    { start: 1, panel: '/b.svg', alt: 'Case B', text: 'Deuxième réplique' },
  ],
};

describe('PitchIntro', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it('lance le pitch avec Entrée, sous-titre chaque case puis se termine', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<PitchIntro script={SHORT} onDone={onDone} />);
    const start = screen.getByRole('button', { name: 'Lancer le pitch' });
    expect(start).toHaveFocus();
    fireEvent.click(start);
    expect(screen.getByText('Première réplique')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Case A' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('Deuxième réplique')).toBeInTheDocument();
    expect(screen.getByText('0:01 / 0:02')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => vi.advanceTimersByTime(5000));
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(onDone).toHaveBeenCalled();
  });

  it('se passe avec Échap ou le bouton, et mémorise « ne plus afficher » sur demande', async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    render(<PitchIntro script={PITCH} onDone={onDone} />);
    expect(screen.getByText('Version provisoire')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Ne plus afficher'));
    expect(JSON.parse(localStorage.getItem(PITCH_STORAGE_KEY) ?? '{}')).toEqual({ skip: true });
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: /Passer/ }));
    expect(onDone).toHaveBeenCalledTimes(2);
  });

  it('suit la voix off quand elle existe', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue();
    const onDone = vi.fn();
    const { container } = render(
      <PitchIntro
        script={{ ...SHORT, audio: { src: '/voix.mp3', captions: '/voix.vtt' } }}
        onDone={onDone}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Lancer le pitch' }));
    expect(play).toHaveBeenCalled();
    const audio = container.querySelector('audio') as HTMLAudioElement;
    Object.defineProperty(audio, 'currentTime', { value: 1.5, configurable: true });
    fireEvent.timeUpdate(audio);
    expect(screen.getByText('Deuxième réplique')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(pause).toHaveBeenCalled();
    fireEvent.ended(audio);
    expect(onDone).toHaveBeenCalled();
  });

  it('se met en pause si le navigateur refuse la lecture du son', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('bloqué'));
    render(
      <PitchIntro
        script={{ ...SHORT, audio: { src: '/voix.mp3', captions: '/voix.vtt' } }}
        onDone={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Lancer le pitch' }));
    expect(await screen.findByRole('button', { name: 'Reprendre' })).toBeInTheDocument();
  });
});
