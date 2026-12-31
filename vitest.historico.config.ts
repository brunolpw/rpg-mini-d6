import { defineConfig } from 'vitest/config';

// Somente os harnesses históricos (baselines congelados). Ver
// tests/playtest/historico/README.md. Não é evidência das regras vigentes.
export default defineConfig({
  test: {
    include: ['tests/playtest/historico/**/*.test.ts'],
    environment: 'node',
    restoreMocks: true,
  },
});
