import { PantryItem } from '../models/PantryItem.js';
import { ApiError } from '../utils/ApiError.js';
import { statusRange } from '../utils/expiry.js';
import { addDepletedItem } from './shopping.service.js';

// Every query includes `owner`, so another user's item looks exactly like a missing one.

const notFound = () => new ApiError(404, 'Pantry item not found');

// _id breaks ties, so items with equal values never repeat or go missing between pages.
// ObjectIds increase over time, so for -created the tie-breaker must descend as well.
const SORTS = {
  expiry: { expiryDate: 1, _id: 1 },
  '-expiry': { expiryDate: -1, _id: 1 },
  name: { name: 1, _id: 1 },
  '-created': { createdAt: -1, _id: -1 },
};

// Without this, a search for "a.c" or "(" would be treated as a regular expression.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildFilter(owner, { search, category, location, status }) {
  const filter = { owner };
  if (search) filter.name = { $regex: escapeRegex(search), $options: 'i' };
  if (category) filter.category = category;
  if (location) filter.location = location;
  if (status) {
    filter.expiryDate = statusRange(status);
    // Nothing is left to expire once an item is used up. The dashboard counts the same way.
    filter.quantity = { $gt: 0 };
  }
  return filter;
}

export async function listItems(owner, query) {
  const { sort, page, limit } = query;
  const filter = buildFilter(owner, query);

  const [items, total] = await Promise.all([
    PantryItem.find(filter)
      .collation({ locale: 'en', strength: 2 }) // sort names without regard to case
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    PantryItem.countDocuments(filter),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function createItem(owner, data) {
  return PantryItem.create({ ...data, owner });
}

export async function getItem(owner, id) {
  const item = await PantryItem.findOne({ _id: id, owner });
  if (!item) throw notFound();
  return item;
}

export async function updateItem(owner, id, changes) {
  const item = await PantryItem.findOneAndUpdate({ _id: id, owner }, changes, {
    new: true,
    runValidators: true,
  });
  if (!item) throw notFound();
  return item;
}

export async function deleteItem(owner, id) {
  const item = await PantryItem.findOneAndDelete({ _id: id, owner });
  if (!item) throw notFound();
}

export async function useItem(owner, id, amount) {
  // The quantity check and the decrement are one atomic operation, so two requests
  // at the same time cannot take the quantity below zero.
  const item = await PantryItem.findOneAndUpdate(
    { _id: id, owner, quantity: { $gte: amount } },
    [{ $set: { quantity: { $round: [{ $subtract: ['$quantity', amount] }, 3] } } }],
    { new: true }
  );

  if (!item) {
    // Either the item does not exist (getItem throws 404) or there is not enough left.
    const { quantity, unit } = await getItem(owner, id);
    throw new ApiError(400, `Cannot use ${amount} ${unit}: only ${quantity} ${unit} left`);
  }

  const addToList = item.quantity === 0 && item.autoRestock;
  // The last amount used is the best guess we have for how much to buy.
  if (addToList) await addDepletedItem(item, amount);

  return { item, addedToShoppingList: addToList };
}
