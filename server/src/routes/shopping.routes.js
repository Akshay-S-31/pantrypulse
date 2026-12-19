import { Router } from 'express';
import * as shopping from '../controllers/shopping.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createShoppingSchema,
  restockSchema,
  updateShoppingSchema,
} from '../schemas/shopping.schema.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(requireAuth);

router.get('/', asyncHandler(shopping.list));
router.post('/', validate(createShoppingSchema), asyncHandler(shopping.create));
router.patch('/:id', validate(updateShoppingSchema), asyncHandler(shopping.update));
router.delete('/:id', asyncHandler(shopping.remove));
router.post('/:id/restock', validate(restockSchema), asyncHandler(shopping.restock));

export default router;
