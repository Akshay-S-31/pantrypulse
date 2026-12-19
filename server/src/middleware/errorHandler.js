import { env } from '../config/env.js';

// Turns any thrown error into { status, message, details }.
function describe(err) {
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return { status: 400, message: 'Validation failed', details };
  }
  if (err.name === 'CastError') {
    return { status: 400, message: `Invalid ${err.path === '_id' ? 'id' : err.path}` };
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return {
      status: 409,
      message: `That ${field} is already in use`,
      details: [{ field, message: 'Already in use' }],
    };
  }
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return { status: 401, message: 'Your session has expired. Please log in again.' };
  }
  // ApiError, plus client errors raised by Express itself such as malformed JSON.
  if (err.status >= 400 && err.status < 500) {
    return { status: err.status, message: err.message, details: err.details };
  }
  return { status: 500, message: 'Internal server error' };
}

// Four arguments are required: that is how Express recognises an error handler.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const { status, message, details } = describe(err);
  const error = { message };
  if (details) error.details = details;

  if (status === 500) {
    console.error(err);
    if (env.NODE_ENV !== 'production') error.stack = err.stack;
  }

  res.status(status).json({ success: false, error });
}
