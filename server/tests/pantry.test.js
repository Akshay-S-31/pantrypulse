import { PantryItem } from '../src/models/PantryItem.js';
import { addItem, day, fieldsOf, itemBody, loginAs, useTestDB } from './setup/helpers.js';

useTestDB();

let agent;
beforeEach(async () => {
  agent = await loginAs();
});

const names = (res) => res.body.data.map((item) => item.name);

describe('CRUD', () => {
  test('creates, reads, updates and deletes an item', async () => {
    const created = await addItem(agent);
    expect(created).toMatchObject({ name: 'Milk', autoRestock: true, notes: '', status: 'fresh' });

    const url = `/api/v1/pantry/${created.id}`;
    const read = await agent.get(url).expect(200);
    expect(read.body.data).toEqual(created);

    const updated = await agent.patch(url).send({ quantity: 5 }).expect(200);
    expect(updated.body.data.quantity).toBe(5);

    await agent.delete(url).expect(200);
    await agent.get(url).expect(404);
  });

  test('PATCH leaves fields that were not sent unchanged', async () => {
    const item = await addItem(agent, { autoRestock: false, notes: 'Semi-skimmed' });
    const res = await agent.patch(`/api/v1/pantry/${item.id}`).send({ name: 'Oat milk' });
    expect(res.body.data).toMatchObject({
      name: 'Oat milk',
      autoRestock: false,
      notes: 'Semi-skimmed',
    });
  });
});

describe('validation', () => {
  test.each([
    ['name', { name: '   ' }],
    ['name', { name: '<b></b>' }],
    ['name', { name: 'x'.repeat(81) }],
    ['category', { category: 'toys' }],
    ['quantity', { quantity: -1 }],
    ['quantity', { quantity: 'two' }],
    ['unit', { unit: 'barrel' }],
    ['expiryDate', { expiryDate: 'tomorrow' }],
    ['expiryDate', { expiryDate: day(-1) }],
    ['location', { location: 'garage' }],
    ['notes', { notes: 'x'.repeat(301) }],
  ])('create rejects a bad %s: %j', async (field, override) => {
    const res = await agent.post('/api/v1/pantry').send(itemBody(override)).expect(400);
    expect(fieldsOf(res)).toEqual([field]);
  });

  test('today is an acceptable expiry date', async () => {
    const item = await addItem(agent, { expiryDate: day(0) });
    expect(item.status).toBe('expiring_soon');
  });

  test('edit allows a past expiry date', async () => {
    const item = await addItem(agent);
    const res = await agent
      .patch(`/api/v1/pantry/${item.id}`)
      .send({ expiryDate: day(-2) })
      .expect(200);
    expect(res.body.data.status).toBe('expired');
  });

  test('strips HTML tags from names', async () => {
    const item = await addItem(agent, { name: ' <i>Whole</i>  milk ' });
    expect(item.name).toBe('Whole milk');
  });

  test('rejects an empty update, a malformed id and malformed JSON', async () => {
    const item = await addItem(agent);
    await agent.patch(`/api/v1/pantry/${item.id}`).send({}).expect(400);
    await agent.get('/api/v1/pantry/not-an-id').expect(400);
    await agent.post('/api/v1/pantry').type('json').send('{oops').expect(400);
  });
});

describe('listing', () => {
  beforeEach(async () => {
    await addItem(agent, { name: 'Milk (2%)', expiryDate: day(3) });
    await addItem(agent, { name: 'apple', category: 'produce', expiryDate: day(4) });
    await addItem(agent, { name: 'Bread', category: 'grains', location: 'pantry' });
    const old = await addItem(agent, { name: 'Yogurt' });
    await PantryItem.updateOne({ _id: old.id }, { expiryDate: new Date(day(-1)) });
  });

  test.each([
    ['', ['Yogurt', 'Milk (2%)', 'apple', 'Bread']],
    ['sort=-expiry', ['Bread', 'apple', 'Milk (2%)', 'Yogurt']],
    ['sort=name', ['apple', 'Bread', 'Milk (2%)', 'Yogurt']],
    ['sort=-created', ['Yogurt', 'Bread', 'apple', 'Milk (2%)']],
    ['status=expired', ['Yogurt']],
    ['status=expiring_soon', ['Milk (2%)']],
    ['status=fresh', ['apple', 'Bread']],
    ['category=dairy', ['Yogurt', 'Milk (2%)']],
    ['location=pantry', ['Bread']],
    ['search=APP', ['apple']],
    ['search=(2', ['Milk (2%)']],
    ['category=dairy&status=expired', ['Yogurt']],
  ])('?%s', async (query, expected) => {
    const res = await agent.get(`/api/v1/pantry?${query}`).expect(200);
    expect(names(res)).toEqual(expected);
  });

  test('paginates and reports totals', async () => {
    const res = await agent.get('/api/v1/pantry?page=2&limit=3').expect(200);
    expect(names(res)).toEqual(['Bread']);
    expect(res.body.meta).toEqual({ page: 2, limit: 3, total: 4, totalPages: 2 });
  });

  test('items created in the same millisecond are still sorted newest first', async () => {
    const { owner } = await addItem(agent, { name: 'Older', category: 'snacks' });
    const newer = await addItem(agent, { name: 'Newer', category: 'snacks' });
    // timestamps: false stops Mongoose from protecting createdAt against changes.
    await PantryItem.updateMany(
      { owner, category: 'snacks' },
      { createdAt: new Date(newer.createdAt) },
      { timestamps: false, overwriteImmutable: true }
    );
    const res = await agent.get('/api/v1/pantry?sort=-created&category=snacks');
    expect(new Set(res.body.data.map((item) => item.createdAt)).size).toBe(1);
    expect(names(res)).toEqual(['Newer', 'Older']);
  });

  test('a used-up item is listed, but does not match a status filter', async () => {
    await addItem(agent, { name: 'Empty jar', quantity: 0, expiryDate: day(1) });
    const all = await agent.get('/api/v1/pantry');
    const soon = await agent.get('/api/v1/pantry?status=expiring_soon');
    expect(names(all)).toContain('Empty jar');
    expect(names(soon)).toEqual(['Milk (2%)']);
  });

  test.each(['status=old', 'sort=price', 'page=0', 'limit=51', 'search[$ne]=x'])(
    'rejects ?%s',
    async (query) => {
      await agent.get(`/api/v1/pantry?${query}`).expect(400);
    }
  );
});

describe('ownership isolation', () => {
  test("user B gets 404 for user A's item and cannot change it", async () => {
    const item = await addItem(agent);
    const url = `/api/v1/pantry/${item.id}`;
    const other = await loginAs('bob@example.com');

    await other.get(url).expect(404);
    await other.patch(url).send({ name: 'Stolen' }).expect(404);
    await other.post(`${url}/use`).send({ amount: 1 }).expect(404);
    await other.delete(url).expect(404);
    expect((await other.get('/api/v1/pantry')).body.data).toEqual([]);

    const unchanged = await agent.get(url).expect(200);
    expect(unchanged.body.data).toEqual(item);
  });

  test('the owner cannot be set or changed through the body', async () => {
    const other = await loginAs('bob@example.com');
    const foreign = await addItem(other);
    const mine = await addItem(agent, { owner: foreign.owner });
    expect(mine.owner).not.toBe(foreign.owner);

    const res = await agent
      .patch(`/api/v1/pantry/${mine.id}`)
      .send({ owner: foreign.owner, quantity: 1 });
    expect(res.body.data.owner).toBe(mine.owner);
  });
});

describe('POST /pantry/:id/use', () => {
  const use = (item, amount) => agent.post(`/api/v1/pantry/${item.id}/use`).send({ amount });
  const shoppingList = async () => (await agent.get('/api/v1/shopping')).body.data;

  test('decrements without touching the shopping list while stock is left', async () => {
    const item = await addItem(agent, { quantity: 3 });
    const res = await use(item, 1).expect(200);
    expect(res.body.data.quantity).toBe(2);
    expect(res.body.meta.addedToShoppingList).toBe(false);
    expect(await shoppingList()).toEqual([]);
  });

  test('rejects more than is left and leaves the quantity alone', async () => {
    const item = await addItem(agent, { quantity: 2 });
    const res = await use(item, 3).expect(400);
    expect(res.body.error.message).toMatch(/only 2 l left/);
    const after = await agent.get(`/api/v1/pantry/${item.id}`);
    expect(after.body.data.quantity).toBe(2);
  });

  test.each([0, -1, 'one', undefined])('rejects amount %p', async (amount) => {
    const item = await addItem(agent);
    await use(item, amount).expect(400);
  });

  test('reaching zero adds the item to the shopping list', async () => {
    const item = await addItem(agent, { quantity: 2 });
    const res = await use(item, 2).expect(200);
    expect(res.body.data.quantity).toBe(0);
    expect(res.body.meta.addedToShoppingList).toBe(true);

    const list = await shoppingList();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      name: 'Milk',
      unit: 'l',
      quantity: 2,
      checked: false,
      sourceItem: item.id,
    });
  });

  test('reaching zero with autoRestock off adds nothing', async () => {
    const item = await addItem(agent, { quantity: 1, autoRestock: false });
    const res = await use(item, 1).expect(200);
    expect(res.body.meta.addedToShoppingList).toBe(false);
    expect(await shoppingList()).toEqual([]);
  });

  test('running out twice does not duplicate an unchecked entry', async () => {
    const item = await addItem(agent, { quantity: 1 });
    await use(item, 1).expect(200);
    await agent.patch(`/api/v1/pantry/${item.id}`).send({ quantity: 1 }).expect(200);
    await use(item, 1).expect(200);
    expect(await shoppingList()).toHaveLength(1);
  });

  test('decimal amounts reach exactly zero', async () => {
    const item = await addItem(agent, { quantity: 0.3, unit: 'kg' });
    await use(item, 0.1).expect(200);
    await use(item, 0.1).expect(200);
    const res = await use(item, 0.1).expect(200);
    expect(res.body.data.quantity).toBe(0);
  });

  test('parallel requests cannot take the quantity below zero', async () => {
    const item = await addItem(agent, { quantity: 3 });
    const results = await Promise.all([1, 2, 3, 4, 5].map(() => use(item, 1)));
    expect(results.filter((res) => res.status === 200)).toHaveLength(3);
    const after = await agent.get(`/api/v1/pantry/${item.id}`);
    expect(after.body.data.quantity).toBe(0);
  });
});
