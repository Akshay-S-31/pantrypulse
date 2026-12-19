import { env } from '../config/env.js';

// Four arguments are required: that is how Express recognises an error handler.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status ?? 500;
  const error = { message: status < 500 ? err.message : 'Internal server error' };
  if (err.details) error.details = err.details;

  if (status >= 500) {
    console.error(err);
    if (env.NODE_ENV !== 'production') error.stack = err.stack;
  }

  res.status(status).json({ success: false, error });
}
