import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

// Unmount components between tests (only for tests running in the jsdom environment).
afterEach(async () => {
  if (typeof document === 'undefined') return;
  const { cleanup } = await import('@testing-library/react');
  cleanup();
});
