import { defineConfig } from 'vitest/config';

// Fijado aquí (no en el script) para que npm test, npx vitest y Stryker corran en UTC.
process.env.TZ = 'UTC';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    setupFiles: ['tests/apoyo/exigir-utc.ts'],
  },
});
