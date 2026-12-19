import { addItem, day, fieldsOf, loginAs, useTestDB } from './setup/helpers.js';

useTestDB();

let agent;
beforeEach(async () => {
  agent = await loginAs();
});

async function addShopping(body) {
  const res = await agent.post('/api/v1/shopping').send(body).expect(201);
  return res.body.data;
}
const pantry = async () => (await agent.get('/api/v1/pantry')).body.data;

describe('CRUD', () => {
  test('adds with defaults, checks off and deletes', async () => {
    const item = await addShopping({ name: 'Eggs' });
    expect(item).toMatchObject({ name: 'Eggs', quantity: 1, unit: 'pcs', checked: false });

    const url = `/api/v1/shopping/${item.id}`;
    const checked = await agent.patch(url).send({ checked: true }).expect(200);
    expect(checked.body.data.checked).toBe(true);

    await agent.delete(url).expect(200);
    await agent.delete(url).expect(404);
  });

  test('lists unchecked items first', async () => {
    await addShopping({ name: 'First' });
    const second = await addShopping({ name: 'Second' });
    await agent.patch(`/api/v1/shopping/${second.id}`).send({ checked: true });
    const res = await agent.get('/api/v1/shopping').expect(200);
    expect(res.body.data.map((item) => item.name)).toEqual(['First', 'Second']);
  });

  test('rejects an empty name and a zero quantity', async () => {
    const res = await agent.post('/api/v1/shopping').send({ name: ' ', quantity: 0 }).expect(400);
    expect(fieldsOf(res)).toEqual(['name', 'quantity']);
  });

  test("another user cannot read, change, restock or delete someone's entry", async () => {
    const item = await addShopping({ name: 'Eggs' });
    const url = `/api/v1/shopping/${item.id}`;
    const other = await loginAs('bob@example.com');

    expect((await other.get('/api/v1/shopping')).body.data).toEqual([]);
    await other.patch(url).send({ checked: true }).expect(404);
    await other.post(`${url}/restock`).expect(404);
    await other.delete(url).expect(404);
  });
});

describe('POST /shopping/:id/restock', () => {
  const restock = (item, body) => agent.post(`/api/v1/shopping/${item.id}/restock`).send(body);

  test('creates a pantry item when there is no match', async () => {
    const item = await addShopping({ name: 'Eggs', quantity: 12 });
    const res = await restock(item, { expiryDate: day(20) }).expect(200);

    expect(res.body.data.shoppingItem.checked).toBe(true);
    expect(await pantry()).toEqual([res.body.data.pantryItem]);
    expect(res.body.data.pantryItem).toMatchObject({
      name: 'Eggs',
      quantity: 12,
      expiryDate: `${day(20)}T00:00:00.000Z`,
    });
  });

  test('uses a 7 day expiry when none is given', async () => {
    const item = await addShopping({ name: 'Eggs' });
    const res = await restock(item).expect(200);
    expect(res.body.data.pantryItem.expiryDate).toBe(`${day(7)}T00:00:00.000Z`);
  });

  test('adds to an existing item, ignoring case, and keeps the earlier expiry', async () => {
    await addItem(agent, { name: 'Milk', quantity: 1, expiryDate: day(2) });
    const item = await addShopping({ name: 'milk', quantity: 2, unit: 'l' });
    await restock(item, { expiryDate: day(9) }).expect(200);

    const items = await pantry();
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      name: 'Milk',
      quantity: 3,
      category: 'dairy',
      expiryDate: `${day(2)}T00:00:00.000Z`,
    });
  });

  test('refills a used-up item and gives it the new expiry', async () => {
    const milk = await addItem(agent, { quantity: 1, expiryDate: day(1) });
    await agent.post(`/api/v1/pantry/${milk.id}/use`).send({ amount: 1 }).expect(200);
    const [entry] = (await agent.get('/api/v1/shopping')).body.data;
    await restock(entry, { expiryDate: day(9) }).expect(200);

    const items = await pantry();
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: milk.id,
      quantity: 1,
      expiryDate: `${day(9)}T00:00:00.000Z`,
    });
  });

  test('a different unit becomes a separate pantry item', async () => {
    await addItem(agent, { name: 'Milk', quantity: 500, unit: 'ml' });
    const item = await addShopping({ name: 'Milk', quantity: 2, unit: 'l' });
    await restock(item).expect(200);
    expect(await pantry()).toHaveLength(2);
  });

  test("does not add to another user's item of the same name", async () => {
    const other = await loginAs('bob@example.com');
    const theirs = await addItem(other, { quantity: 1 });
    const item = await addShopping({ name: 'Milk', quantity: 2, unit: 'l' });
    await restock(item).expect(200);
    const after = await other.get(`/api/v1/pantry/${theirs.id}`);
    expect(after.body.data.quantity).toBe(1);
  });

  test('restocking twice only adds once', async () => {
    const item = await addShopping({ name: 'Eggs', quantity: 6 });
    const results = await Promise.all([restock(item), restock(item)]);
    expect(results.map((res) => res.status).sort()).toEqual([200, 409]);
    expect((await pantry())[0].quantity).toBe(6);
  });

  test('rejects a past expiry date and leaves the entry unchecked', async () => {
    const item = await addShopping({ name: 'Eggs' });
    await restock(item, { expiryDate: day(-1) }).expect(400);
    const [entry] = (await agent.get('/api/v1/shopping')).body.data;
    expect(entry.checked).toBe(false);
  });
});
