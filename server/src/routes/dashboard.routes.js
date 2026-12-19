import { Router } from 'express';
import * as dashboard from '../controllers/dashboard.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/summary', requireAuth, asyncHandler(dashboard.summary));

export default router;
