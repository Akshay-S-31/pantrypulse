import { api } from './client.js';

export async function listPantry(filters) {
  // Leave out empty filters: the API rejects "category=" as an unknown category.
  const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
  const res = await api.get('/pantry', { params });
  return { items: res.data.data, meta: res.data.meta };
}

export const createItem = (body) => api.post('/pantry', body).then((res) => res.data.data);
export const updateItem = (id, body) =>
  api.patch(`/pantry/${id}`, body).then((res) => res.data.data);
export const deleteItem = (id) => api.delete(`/pantry/${id}`);

export async function consumeItem(id, amount) {
  const res = await api.post(`/pantry/${id}/use`, { amount });
  return { item: res.data.data, addedToShoppingList: res.data.meta.addedToShoppingList };
}
