import { defineConfig } from 'vitest/config';

// RA2 VM Mobile, 2026-12-18. Public tests run without game files.
export default defineConfig({
  test: {
    // Prevent accidental it.only / describe.only commits from making CI report success after running only part of the suite.
    allowOnly: false,
    include: ['tests/**/*.test.ts', 'packages/*/tests/**/*.test.ts'],
    testTimeout: 20_000,
  },
});
