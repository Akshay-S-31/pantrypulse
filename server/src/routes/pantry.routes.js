import { Router } from 'express';
import * as pantry from '../controllers/pantry.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(requireAuth);

router.post('/', asyncHandler(pantry.create));
router.get('/:id', asyncHandler(pantry.get));
router.patch('/:id', asyncHandler(pantry.update));
router.delete('/:id', asyncHandler(pantry.remove));

export default router;
