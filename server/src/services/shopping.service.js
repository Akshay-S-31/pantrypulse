import { ShoppingItem } from '../models/ShoppingItem.js';
import { ApiError } from '../utils/ApiError.js';

const notFound = () => new ApiError(404, 'Shopping item not found');

export async function listItems(owner) {
  // Things still to buy first, newest first within each group.
  return ShoppingItem.find({ owner }).sort({ checked: 1, createdAt: -1 });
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
