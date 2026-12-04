import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

// jsdom has no media playback (it only logs "not implemented"): silent stand-ins, spied on by tests.
if (typeof HTMLMediaElement !== 'undefined') {
  HTMLMediaElement.prototype.play = () => Promise.resolve();
  HTMLMediaElement.prototype.pause = () => undefined;
}

// Unmount components between tests (only for tests running in the jsdom environment).
afterEach(async () => {
  if (typeof document === 'undefined') return;
  const { cleanup } = await import('@testing-library/react');
  cleanup();
});
