import { PantryItem } from '../models/PantryItem.js';
import { ShoppingItem } from '../models/ShoppingItem.js';
import { ApiError } from '../utils/ApiError.js';
import { daysFromToday } from '../utils/expiry.js';

const DEFAULT_SHELF_LIFE_DAYS = 7;

const notFound = () => new ApiError(404, 'Shopping item not found');

export async function listItems(owner) {
  // Things still to buy first, newest first within each group.
  return ShoppingItem.find({ owner }).sort({ checked: 1, createdAt: -1, _id: -1 });
}

export async function createItem(owner, data) {
  return ShoppingItem.create({ ...data, owner });
}

export async function updateItem(owner, id, changes) {
  const item = await ShoppingItem.findOneAndUpdate({ _id: id, owner }, changes, {
    new: true,
    runValidators: true,
  });
  if (!item) throw notFound();
  return item;
}

export async function deleteItem(owner, id) {
  const item = await ShoppingItem.findOneAndDelete({ _id: id, owner });
  if (!item) throw notFound();
}

// Called when a pantry item runs out. If an unchecked entry for that item is already
// on the list, it is left alone rather than duplicated.
export async function addDepletedItem(pantryItem, quantity) {
  const { owner, name, unit, _id: sourceItem } = pantryItem;
  return ShoppingItem.findOneAndUpdate(
    { owner, sourceItem, checked: false },
    { $setOnInsert: { name, unit, quantity } },
    { upsert: true, new: true }
  );
}

// Checks the entry off and puts what was bought into the pantry.
export async function restockItem(owner, id, expiryDate = daysFromToday(DEFAULT_SHELF_LIFE_DAYS)) {
  // Requiring checked: false means a double click cannot add the quantity twice.
  const shoppingItem = await ShoppingItem.findOneAndUpdate(
    { _id: id, owner, checked: false },
    { checked: true },
    { new: true }
  );
  if (!shoppingItem) {
    if (await ShoppingItem.exists({ _id: id, owner })) {
      throw new ApiError(409, 'This item is already checked off');
    }
    throw notFound();
  }

  const pantryItem = await addToPantry(owner, shoppingItem, expiryDate);
  return { shoppingItem, pantryItem };
}

async function addToPantry(owner, { name, unit, quantity }, expiryDate) {
  // The unit must match too: adding "2 l" to "500 ml" would give a wrong total.
  const existing = await PantryItem.findOneAndUpdate(
    { owner, name, unit },
    [
      {
        $set: {
          quantity: { $round: [{ $add: ['$quantity', quantity] }, 3] },
          // If older stock is left, keep the earlier date so its expiry is not hidden.
          expiryDate: {
            $cond: [{ $eq: ['$quantity', 0] }, expiryDate, { $min: ['$expiryDate', expiryDate] }],
          },
        },
      },
    ],
    {
      new: true,
      collation: { locale: 'en', strength: 2 }, // "milk" matches "Milk"
      sort: { quantity: 1 }, // prefer topping up an entry that has run out
    }
  );
  if (existing) return existing;

  // A shopping entry has no category or location, so use neutral ones the user can edit.
  return PantryItem.create({
    owner,
    name,
    unit,
    quantity,
    expiryDate,
    category: 'other',
    location: 'pantry',
  });
}
