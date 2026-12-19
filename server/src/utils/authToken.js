import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE = 'token';

const cookieOptions = {
  httpOnly: true, // JavaScript in the page cannot read it, so XSS cannot steal it
  sameSite: 'lax', // not sent on cross-site POST/PATCH/DELETE, which blocks CSRF
  secure: env.NODE_ENV === 'production', // HTTPS only in production
};

export function signToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_DAYS * 24 * 60 * 60,
  });
}

// Returns the user id, or throws a JWT error that errorHandler maps to 401.
export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }).sub;
}

export function setAuthCookie(res, userId) {
  res.cookie(AUTH_COOKIE, signToken(userId), {
    ...cookieOptions,
    maxAge: env.JWT_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
}
