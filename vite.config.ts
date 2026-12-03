import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// In dev (Docker), the API runs in the `api` service: the target comes from compose.yaml.
const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': apiTarget },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    environment: 'node',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      // Every source file counts, even when no test imports it (same as Sonar).
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/server/index.ts'],
      reporter: ['text-summary', 'lcov', 'html'],
      reportsDirectory: 'coverage',
    },
  },
});
