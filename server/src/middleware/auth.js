import { ApiError } from '../utils/ApiError.js';
import { AUTH_COOKIE, verifyToken } from '../utils/authToken.js';

// Sets req.userId from the cookie. Every service call is scoped by this id.
export function requireAuth(req, res, next) {
  const token = req.cookies[AUTH_COOKIE];
  if (!token) throw new ApiError(401, 'Please log in');
  req.userId = verifyToken(token);
  next();
}
