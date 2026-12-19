import * as pantryService from '../services/pantry.service.js';

export async function list(req, res) {
  const { items, meta } = await pantryService.listItems(req.userId, req.query);
  res.json({ success: true, data: items, meta });
}

export async function create(req, res) {
  const item = await pantryService.createItem(req.userId, req.body);
  res.status(201).json({ success: true, data: item });
}

export async function get(req, res) {
  const item = await pantryService.getItem(req.userId, req.params.id);
  res.json({ success: true, data: item });
}

export async function update(req, res) {
  const item = await pantryService.updateItem(req.userId, req.params.id, req.body);
  res.json({ success: true, data: item });
}

export async function remove(req, res) {
  await pantryService.deleteItem(req.userId, req.params.id);
  res.json({ success: true, data: null });
}

export async function use(req, res) {
  const { item, addedToShoppingList } = await pantryService.useItem(
    req.userId,
    req.params.id,
    req.body.amount
  );
  res.json({ success: true, data: item, meta: { addedToShoppingList } });
}
