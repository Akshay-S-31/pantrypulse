import { jest } from '@jest/globals';
import express from 'express';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { createAuthLimiter } from '../src/middleware/rateLimit.js';
import { PantryItem } from '../src/models/PantryItem.js';
import { asyncHandler } from '../src/utils/asyncHandler.js';
import { useTestDB } from './setup/helpers.js';

useTestDB();

test('GET /health reports the database state', async () => {
  const up = await request(app).get('/api/v1/health').expect(200);
  expect(up.body).toEqual({ status: 'ok', db: 'connected' });

  const uri = mongoose.connection.client.s.url;
  await mongoose.disconnect();
  const down = await request(app).get('/api/v1/health').expect(503);
  expect(down.body).toEqual({ status: 'error', db: 'disconnected' });
  await mongoose.connect(uri);
});

test('unknown routes return a JSON 404', async () => {
  const res = await request(app).get('/api/v1/nope').expect(404);
  expect(res.body).toEqual({
    success: false,
    error: { message: 'Route not found: GET /api/v1/nope' },
  });
});

test('only the configured origin is allowed by CORS', async () => {
  const res = await request(app).get('/api/v1/health').set('Origin', 'http://evil.example');
  expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
});

test('the auth limiter answers 429 after the limit', async () => {
  const limited = express();
  limited.use(createAuthLimiter(2), (req, res) => res.json({ success: true }));
  limited.use(errorHandler);

  await request(limited).get('/').expect(200);
  await request(limited).get('/').expect(200);
  const res = await request(limited).get('/').expect(429);
  expect(res.body.error.message).toMatch(/Too many attempts/);
});

describe('errorHandler', () => {
  // A tiny app whose only route fails with the given error.
  function failWith(error) {
    const failing = express();
    failing.get(
      '/',
      asyncHandler(async () => {
        throw error;
      })
    );
    failing.use(errorHandler);
    return request(failing).get('/');
  }

  test('hides the message of unexpected errors', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = await failWith(new Error('secret connection string')).expect(500);
    expect(res.body.error.message).toBe('Internal server error');
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  test('maps a Mongoose ValidationError to 400 with details', async () => {
    const error = new PantryItem({ name: 'Milk' }).validateSync();
    const res = await failWith(error).expect(400);
    expect(res.body.error.details.map((detail) => detail.field)).toContain('category');
  });
});
