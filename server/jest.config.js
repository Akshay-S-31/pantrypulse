export default {
  testEnvironment: 'node',
  globalSetup: './tests/setup/globalSetup.js',
  setupFiles: ['./tests/setup/env.js'],
  testMatch: ['**/tests/**/*.test.js'],
  testTimeout: 30000,
  // index.js (process start-up) and the seed script are run by hand, not by unit tests.
  collectCoverageFrom: ['src/**/*.js', '!src/index.js', '!src/seed/**'],
  coverageThreshold: { global: { lines: 80 } },
};
