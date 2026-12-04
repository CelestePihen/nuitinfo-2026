// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PITCH_STORAGE_KEY, type PitchScript } from '../lib/pitch/pitch.ts';
import { PitchIntro } from './PitchIntro.tsx';

const SHORT: PitchScript = {
  duration: 2,
  audio: null,
  draft: false,
  pages: [
    {
      src: '/a.svg',
      width: 100,
      height: 100,
      alt: 'Planche A',
      panels: [{ x: 0, y: 0, width: 50, height: 50, alt: 'Case A' }],
    },
  ],
  cues: [
    { start: 0, page: 0, panel: null, text: 'Première réplique' },
    { start: 1, page: 0, panel: 0, text: 'Deuxième réplique' },
  ],
};
const VOICED: PitchScript = {
  ...SHORT,
  audio: { src: '/voix.mp3', captions: '/voix.vtt', credit: 'Musique : Morceau, Artiste' },
};

const world = (container: HTMLElement) => container.querySelector<HTMLElement>('.intro__world');

describe('PitchIntro', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('lance le pitch avec Entrée, la caméra suit les cases, puis se termine', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    const { container } = render(<PitchIntro script={SHORT} onDone={onDone} />);
    const start = screen.getByRole('button', { name: 'Lancer le pitch' });
    expect(start).toHaveFocus();
    fireEvent.click(start);
    expect(screen.getByText('Première réplique')).toBeInTheDocument();
    expect(screen.getByText('Planche A')).toBeInTheDocument();
    const overview = world(container)?.style.transform;
    expect(overview).toMatch(/^translate\(.+\) scale\(.+\)$/);

    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('Deuxième réplique')).toBeInTheDocument();
    expect(screen.getByText('Case A')).toBeInTheDocument();
    expect(screen.getByText('0:01 / 0:02')).toBeInTheDocument();
    // Closer on the panel than on the whole page.
    expect(world(container)?.style.transform).not.toBe(overview);
    expect(container.querySelector<HTMLElement>('.intro__focus')?.style.width).toBe('50px');

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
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
    render(<PitchIntro script={{ ...SHORT, draft: true }} onDone={onDone} />);
    expect(screen.getByText('Version provisoire')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Plein écran' })).not.toBeInTheDocument();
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
    const { container } = render(<PitchIntro script={VOICED} onDone={onDone} />);
    expect(screen.getByText('Musique : Morceau, Artiste')).toBeInTheDocument();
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
    render(<PitchIntro script={VOICED} onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Lancer le pitch' }));
    expect(await screen.findByRole('button', { name: 'Reprendre' })).toBeInTheDocument();
  });

  it('passe en plein écran au lancement, le quitte sur demande et à la fin', async () => {
    const user = userEvent.setup();
    // jsdom has no Fullscreen API: a minimal one, removed at the end.
    let current: Element | null = null;
    const request = vi.fn(() => {
      current = document.querySelector('.intro');
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    });
    const exit = vi.fn(() => {
      current = null;
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    });
    Object.defineProperties(document, {
      fullscreenEnabled: { get: () => true, configurable: true },
      fullscreenElement: { get: () => current, configurable: true },
      exitFullscreen: { value: exit, configurable: true },
    });
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      value: request,
      configurable: true,
    });

    try {
      const { unmount } = render(<PitchIntro script={SHORT} onDone={vi.fn()} />);
      await user.click(screen.getByRole('button', { name: 'Lancer le pitch' }));
      expect(request).toHaveBeenCalledTimes(1);
      await user.click(screen.getByRole('button', { name: 'Quitter le plein écran' }));
      expect(exit).toHaveBeenCalledTimes(1);
      await user.click(screen.getByRole('button', { name: 'Plein écran' }));
      expect(request).toHaveBeenCalledTimes(2);
      unmount();
      expect(exit).toHaveBeenCalledTimes(2);
    } finally {
      for (const key of ['fullscreenEnabled', 'fullscreenElement', 'exitFullscreen']) {
        Reflect.deleteProperty(document, key);
      }
      Reflect.deleteProperty(HTMLElement.prototype, 'requestFullscreen');
    }
  });

  it('recadre la caméra quand la taille de l’écran change', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    let resize: (() => void) | undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe = observe;
        disconnect = disconnect;
      },
    );
    const { unmount } = render(<PitchIntro script={SHORT} onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Lancer le pitch' }));
    expect(observe).toHaveBeenCalled();
    act(() => resize?.());
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
