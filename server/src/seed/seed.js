// Creates (or resets) the demo account. Only the demo user's own data is touched.
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { PantryItem } from '../models/PantryItem.js';
import { ShoppingItem } from '../models/ShoppingItem.js';
import { User } from '../models/User.js';
import { daysFromToday } from '../utils/expiry.js';

const DEMO = { name: 'Demo User', email: 'demo@pantrypulse.dev', password: 'Demo@1234' };

// [name, category, quantity, unit, days until expiry, location, notes]
const ITEMS = [
  ['Baby spinach', 'produce', 200, 'g', -2, 'fridge', 'Check before using'],
  ['Natural yogurt', 'dairy', 500, 'g', -1, 'fridge'],
  ['Sourdough loaf', 'grains', 1, 'pcs', -1, 'pantry'],
  ['Whole milk', 'dairy', 2, 'l', 0, 'fridge'],
  ['Chicken thighs', 'meat', 0.6, 'kg', 1, 'fridge', 'For the curry'],
  ['Strawberries', 'produce', 250, 'g', 1, 'fridge'],
  ['Paneer', 'dairy', 200, 'g', 2, 'fridge'],
  ['Bananas', 'produce', 5, 'pcs', 3, 'pantry'],
  ['Orange juice', 'beverages', 1, 'l', 3, 'fridge'],
  ['Tomatoes', 'produce', 6, 'pcs', 5, 'fridge'],
  ['Free-range eggs', 'dairy', 12, 'pcs', 12, 'fridge'],
  ['Cheddar', 'dairy', 350, 'g', 18, 'fridge'],
  ['Hummus', 'condiments', 0, 'pack', 6, 'fridge'],
  ['Onions', 'produce', 1.5, 'kg', 21, 'pantry'],
  ['Frozen peas', 'frozen', 900, 'g', 180, 'freezer'],
  ['Vanilla ice cream', 'frozen', 1, 'l', 120, 'freezer'],
  ['Salmon fillets', 'meat', 4, 'pcs', 60, 'freezer', 'Defrost overnight'],
  ['Basmati rice', 'grains', 5, 'kg', 365, 'pantry'],
  ['Penne pasta', 'grains', 500, 'g', 400, 'pantry'],
  ['Chickpeas', 'canned', 4, 'pcs', 600, 'pantry'],
  ['Chopped tomatoes', 'canned', 3, 'pcs', 540, 'pantry'],
  ['Olive oil', 'condiments', 750, 'ml', 300, 'pantry'],
  ['Soy sauce', 'condiments', 250, 'ml', 240, 'pantry'],
  ['Salted crisps', 'snacks', 6, 'pack', 45, 'pantry'],
  ['Green tea', 'beverages', 2, 'pack', 270, 'pantry'],
  ['Baking soda', 'other', 1, 'pack', 500, 'pantry'],
];

await connectDB(env.MONGO_URI);

const passwordHash = await bcrypt.hash(DEMO.password, 10);
const user = await User.findOneAndUpdate(
  { email: DEMO.email },
  { name: DEMO.name, passwordHash },
  { upsert: true, new: true }
);
const owner = user._id;

await PantryItem.deleteMany({ owner });
await ShoppingItem.deleteMany({ owner });

const items = await PantryItem.create(
  ITEMS.map(([name, category, quantity, unit, days, location, notes]) => ({
    owner,
    name,
    category,
    quantity,
    unit,
    expiryDate: daysFromToday(days),
    location,
    notes,
  }))
);

const hummus = items.find((item) => item.name === 'Hummus');
await ShoppingItem.create([
  { owner, name: 'Hummus', quantity: 1, unit: 'pack', sourceItem: hummus._id },
  { owner, name: 'Coffee beans', quantity: 500, unit: 'g' },
  { owner, name: 'Lemons', quantity: 4, unit: 'pcs' },
  { owner, name: 'Washing-up sponge', quantity: 1, unit: 'pack', checked: true },
]);

console.log(`Seeded ${items.length} pantry items. Log in with ${DEMO.email} / ${DEMO.password}`);
await disconnectDB();
