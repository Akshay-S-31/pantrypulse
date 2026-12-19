import { api } from './client.js';

export const getSummary = () => api.get('/dashboard/summary').then((res) => res.data.data);
