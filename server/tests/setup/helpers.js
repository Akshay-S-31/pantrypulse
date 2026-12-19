import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import { daysFromToday } from '../../src/utils/expiry.js';

// Call once at the top of a test file: real MongoDB in memory, emptied after every test.
export function useTestDB() {
  let mongo;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    // Wait for the indexes, because duplicate email detection depends on one.
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  });

  afterEach(async () => {
    await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });
}

// Registers a user and returns an agent that keeps the login cookie between requests.
export async function loginAs(email = 'ann@example.com') {
  const agent = request.agent(app);
  await agent
    .post('/api/v1/auth/register')
    .send({ name: 'Test User', email, password: 'Passw0rd!' })
    .expect(201);
  return agent;
}

// "2026-01-31" for the day that is `days` from today.
export const day = (days) => daysFromToday(days).toISOString().slice(0, 10);

export const itemBody = (overrides = {}) => ({
  name: 'Milk',
  category: 'dairy',
  quantity: 2,
  unit: 'l',
  expiryDate: day(10),
  location: 'fridge',
  ...overrides,
});

export async function addItem(agent, overrides) {
  const res = await agent.post('/api/v1/pantry').send(itemBody(overrides)).expect(201);
  return res.body.data;
}

export const fieldsOf = (res) => res.body.error.details.map((detail) => detail.field);
