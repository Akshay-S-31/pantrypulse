export default {
  testEnvironment: 'node',
  setupFiles: ['./tests/setup/env.js'],
  testMatch: ['**/tests/**/*.test.js'],
  // The first run downloads a MongoDB binary, which can take longer than the default 5 seconds.
  testTimeout: 60000,
  // index.js (process start-up) and the seed script are run by hand, not by unit tests.
  collectCoverageFrom: ['src/**/*.js', '!src/index.js', '!src/seed/**'],
  coverageThreshold: { global: { lines: 80 } },
};
