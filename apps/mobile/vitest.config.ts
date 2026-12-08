import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      thresholds: { lines: 90, statements: 90, branches: 90, functions: 90 },
      include: ['src/data/client.ts', 'src/data/localBoard.ts', 'src/data/config.ts', 'src/data/token.ts'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname),
      '@communia/domain': path.resolve(__dirname, '../../packages/domain/src/index.ts'),
    },
  },
});
