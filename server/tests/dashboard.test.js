import { PantryItem } from '../src/models/PantryItem.js';
import { addItem, day, loginAs, useTestDB } from './setup/helpers.js';

useTestDB();

const getSummary = async (agent) =>
  (await agent.get('/api/v1/dashboard/summary').expect(200)).body.data;

test('an empty pantry gives zeros, not missing values', async () => {
  const agent = await loginAs();
  expect(await getSummary(agent)).toEqual({
    statusCounts: { fresh: 0, expiring_soon: 0, expired: 0 },
    categoryCounts: [],
    soonestExpiring: [],
  });
});

test('counts a known set of items correctly', async () => {
  const agent = await loginAs();
  const { owner } = await addItem(agent, { name: 'Day 0', expiryDate: day(0) });
  // Inserted through the model, because the API refuses past dates on create.
  const base = { owner, category: 'produce', quantity: 1, unit: 'pcs', location: 'fridge' };
  await PantryItem.create([
    { ...base, name: 'Day -5', expiryDate: day(-5) },
    { ...base, name: 'Day -1', expiryDate: day(-1) },
    { ...base, name: 'Day 3', expiryDate: day(3) },
    { ...base, name: 'Day 4', expiryDate: day(4), category: 'grains' },
    { ...base, name: 'Day 5', expiryDate: day(5), category: 'grains' },
    { ...base, name: 'Day 6', expiryDate: day(6), category: 'grains' },
    { ...base, name: 'Day 7', expiryDate: day(7), category: 'grains' },
    { ...base, name: 'Used up', expiryDate: day(1), quantity: 0 },
  ]);

  // Another user's items must not be counted.
  await addItem(await loginAs('bob@example.com'), { name: 'Not mine' });

  const summary = await getSummary(agent);
  expect(summary.statusCounts).toEqual({ expired: 2, expiring_soon: 2, fresh: 4 });
  expect(summary.categoryCounts).toEqual([
    { category: 'grains', count: 4 },
    { category: 'produce', count: 3 },
    { category: 'dairy', count: 1 },
  ]);
  expect(summary.soonestExpiring.map((item) => [item.name, item.status])).toEqual([
    ['Day 0', 'expiring_soon'],
    ['Day 3', 'expiring_soon'],
    ['Day 4', 'fresh'],
    ['Day 5', 'fresh'],
    ['Day 6', 'fresh'],
  ]);
});
