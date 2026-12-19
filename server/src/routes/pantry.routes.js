import { Router } from 'express';
import * as pantry from '../controllers/pantry.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createItemSchema,
  listItemsSchema,
  updateItemSchema,
  useItemSchema,
} from '../schemas/pantry.schema.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(listItemsSchema, 'query'), asyncHandler(pantry.list));
router.post('/', validate(createItemSchema), asyncHandler(pantry.create));
router.get('/:id', asyncHandler(pantry.get));
router.patch('/:id', validate(updateItemSchema), asyncHandler(pantry.update));
router.delete('/:id', asyncHandler(pantry.remove));
router.post('/:id/use', validate(useItemSchema), asyncHandler(pantry.use));

export default router;
