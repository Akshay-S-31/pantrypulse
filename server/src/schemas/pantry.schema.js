import { z } from 'zod';
import { CATEGORIES, LOCATIONS, UNITS } from '../models/PantryItem.js';
import { atLeastOneField, calendarDate, futureDate, name, quantity } from './common.js';

// No defaults here: the model sets them on create. A default in this schema would also
// run on PATCH and silently reset fields the client did not send.
const itemFields = z.object({
  name,
  category: z.enum(CATEGORIES, 'Choose a valid category'),
  quantity,
  unit: z.enum(UNITS, 'Choose a valid unit'),
  location: z.enum(LOCATIONS, 'Choose a valid location'),
  notes: z.string().trim().max(300, 'Notes must be 300 characters or fewer').optional(),
  autoRestock: z.boolean().optional(),
});

export const createItemSchema = itemFields.extend({ expiryDate: futureDate });

// Past dates are allowed on edit, so an expired item can still be corrected.
export const updateItemSchema = itemFields
  .extend({ expiryDate: calendarDate })
  .partial()
  .refine(...atLeastOneField);
