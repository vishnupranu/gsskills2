import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/lib/__tests__/*.test.ts', 'encore/lib/**/*.test.ts'],
    environment: 'node',
  },
});
