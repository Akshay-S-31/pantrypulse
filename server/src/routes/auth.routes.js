import { Router } from 'express';
import { env } from '../config/env.js';
import * as auth from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { createAuthLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// Only the password endpoints are limited. The client calls /me on every page load,
// so limiting it would lock people out just for refreshing.
const limiter = createAuthLimiter(env.AUTH_RATE_LIMIT_MAX);

router.post('/register', limiter, validate(registerSchema), asyncHandler(auth.register));
router.post('/login', limiter, validate(loginSchema), asyncHandler(auth.login));
router.post('/logout', auth.logout);
router.get('/me', requireAuth, asyncHandler(auth.me));

export default router;
