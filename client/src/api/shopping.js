import { api } from './client.js';

export const listShopping = () => api.get('/shopping').then((res) => res.data.data);
export const createShopping = (body) => api.post('/shopping', body).then((res) => res.data.data);
export const updateShopping = (id, body) =>
  api.patch(`/shopping/${id}`, body).then((res) => res.data.data);
export const deleteShopping = (id) => api.delete(`/shopping/${id}`);
export const restockShopping = (id, expiryDate) =>
  api.post(`/shopping/${id}/restock`, { expiryDate }).then((res) => res.data.data);
