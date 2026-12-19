import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { fieldsOf, loginAs, useTestDB } from './setup/helpers.js';

useTestDB();

const user = { name: 'Ann', email: 'ann@example.com', password: 'Passw0rd!' };
const register = (body) => request(app).post('/api/v1/auth/register').send(body);
const login = (body) => request(app).post('/api/v1/auth/login').send(body);

describe('POST /auth/register', () => {
  test('creates a user, sets an httpOnly cookie and never returns the hash', async () => {
    const res = await register({ ...user, email: ' Ann@Example.com ' }).expect(201);

    expect(res.body.data).toMatchObject({ name: 'Ann', email: 'ann@example.com' });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
    expect(res.headers['set-cookie'][0]).toMatch(/^token=.+HttpOnly; SameSite=Lax/);
  });

  test('stores a bcrypt hash, not the password', async () => {
    await register(user).expect(201);
    const saved = await User.findOne({ email: user.email }).select('+passwordHash');
    expect(saved.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  test('returns one detail per invalid field', async () => {
    const res = await register({ name: 'A', email: 'nope', password: 'short' }).expect(400);
    expect(fieldsOf(res)).toEqual(['name', 'email', 'password']);
  });

  test('rejects a duplicate email with 409, ignoring case', async () => {
    await register(user).expect(201);
    const res = await register({ ...user, email: 'ANN@example.com' }).expect(409);
    expect(fieldsOf(res)).toEqual(['email']);
  });
});

describe('POST /auth/login', () => {
  beforeEach(() => register(user).expect(201));

  test('succeeds with the right password', async () => {
    const res = await login({ email: user.email, password: user.password }).expect(200);
    expect(res.body.data.email).toBe(user.email);
    expect(res.headers['set-cookie'][0]).toMatch(/^token=/);
  });

  test('gives the same 401 for a wrong password and an unknown email', async () => {
    const wrongPassword = await login({ email: user.email, password: 'wrong' }).expect(401);
    const unknownEmail = await login({ email: 'x@example.com', password: 'wrong' }).expect(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  test('does not accept a query object in place of an email', async () => {
    await login({ email: { $gt: '' }, password: user.password }).expect(400);
  });
});

describe('protected routes', () => {
  test.each([
    ['get', '/auth/me'],
    ['get', '/pantry'],
    ['get', '/dashboard/summary'],
    ['get', '/shopping'],
  ])('%s %s gives 401 without a cookie', async (method, path) => {
    const res = await request(app)[method](`/api/v1${path}`).expect(401);
    expect(res.body.success).toBe(false);
  });

  test('a tampered or expired token gives 401', async () => {
    const expired = jwt.sign({}, process.env.JWT_SECRET, { subject: 'abc', expiresIn: -10 });
    for (const token of ['garbage', expired]) {
      await request(app).get('/api/v1/pantry').set('Cookie', `token=${token}`).expect(401);
    }
  });

  test('/me returns the logged-in user', async () => {
    const agent = await loginAs();
    const res = await agent.get('/api/v1/auth/me').expect(200);
    expect(res.body.data.email).toBe('ann@example.com');
  });

  test('/me gives 401 when the account no longer exists', async () => {
    const agent = await loginAs();
    await User.deleteMany({});
    await agent.get('/api/v1/auth/me').expect(401);
  });

  test('logout clears the cookie', async () => {
    const agent = await loginAs();
    await agent.post('/api/v1/auth/logout').expect(200);
    await agent.get('/api/v1/auth/me').expect(401);
  });
});
