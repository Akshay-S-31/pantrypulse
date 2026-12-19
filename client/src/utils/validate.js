import { isoDay } from './dates.js';

// Quick checks before sending. The API repeats them (and more), because a client can be bypassed.
// Each function returns { fieldName: message }, empty when everything is fine.

export function validateItem(values, { isNew }) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Name is required';
  if (values.quantity === '' || Number(values.quantity) < 0) {
    errors.quantity = 'Enter a quantity of 0 or more';
  }
  if (!values.expiryDate) errors.expiryDate = 'Expiry date is required';
  else if (isNew && values.expiryDate < isoDay()) {
    errors.expiryDate = 'Expiry date cannot be in the past';
  }
  return errors;
}

export function validateRegistration({ name, email, password }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters';
  return errors;
}
