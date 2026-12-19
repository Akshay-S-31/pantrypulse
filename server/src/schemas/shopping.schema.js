import { z } from 'zod';
import { UNITS } from '../models/PantryItem.js';
import { atLeastOneField, futureDate, name, positiveQuantity } from './common.js';

export const createShoppingSchema = z.object({
  name,
  quantity: positiveQuantity.optional(),
  unit: z.enum(UNITS, 'Choose a valid unit').optional(),
});

export const updateShoppingSchema = createShoppingSchema
  .extend({ checked: z.boolean() })
  .partial()
  .refine(...atLeastOneField);

// The body is optional, so a restock without an expiry date still works.
export const restockSchema = z.object({ expiryDate: futureDate.optional() }).default({});
