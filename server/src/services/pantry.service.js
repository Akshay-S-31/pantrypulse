import { PantryItem } from '../models/PantryItem.js';
import { ApiError } from '../utils/ApiError.js';

// Every query includes `owner`, so another user's item looks exactly like a missing one.

const notFound = () => new ApiError(404, 'Pantry item not found');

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
