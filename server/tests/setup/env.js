// Runs before any app code is imported. Values set here win over server/.env.
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://unused-in-tests';
process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long';
process.env.JWT_EXPIRES_DAYS = '7';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
// High enough that ordinary tests never hit it. rateLimit.test.js tests the limiter itself.
process.env.AUTH_RATE_LIMIT_MAX = '1000';
