import { api } from './client.js';

export const register = (body) => api.post('/auth/register', body).then((res) => res.data.data);
export const login = (body) => api.post('/auth/login', body).then((res) => res.data.data);
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/auth/me').then((res) => res.data.data);
