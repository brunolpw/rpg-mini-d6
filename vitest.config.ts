import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // Harnesses históricos (baselines congelados de rodadas/versões
    // anteriores) ficam fora do npm test; rode com npm run test:historico.
    exclude: ['**/node_modules/**', 'tests/playtest/historico/**'],
    environment: 'node',
    restoreMocks: true,
  },
});
