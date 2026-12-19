import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // send the httpOnly login cookie
});

// AuthContext registers a callback here. Clearing the user makes ProtectedRoute
// redirect to the login page, so this file needs to know nothing about routing.
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) onUnauthorized();
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  return error.response?.data?.error?.message ?? 'Cannot reach the server. Please try again.';
}

// Turns the API's details array into { fieldName: message } for showing next to inputs.
export function getFieldErrors(error) {
  const details = error.response?.data?.error?.details ?? [];
  return Object.fromEntries(details.map(({ field, message }) => [field, message]));
}
