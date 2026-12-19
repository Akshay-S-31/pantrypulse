import * as shoppingService from '../services/shopping.service.js';

export async function list(req, res) {
  const items = await shoppingService.listItems(req.userId);
  res.json({ success: true, data: items });
}

export async function create(req, res) {
  const item = await shoppingService.createItem(req.userId, req.body);
  res.status(201).json({ success: true, data: item });
}

export async function update(req, res) {
  const item = await shoppingService.updateItem(req.userId, req.params.id, req.body);
  res.json({ success: true, data: item });
}

export async function remove(req, res) {
  await shoppingService.deleteItem(req.userId, req.params.id);
  res.json({ success: true, data: null });
}

export async function restock(req, res) {
  const { expiryDate } = req.body;
  const data = await shoppingService.restockItem(req.userId, req.params.id, expiryDate);
  res.json({ success: true, data });
}
