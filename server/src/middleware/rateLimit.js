import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/ApiError.js';

export function createAuthLimiter(limit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new ApiError(429, 'Too many attempts. Please try again in 15 minutes.')),
  });
}
