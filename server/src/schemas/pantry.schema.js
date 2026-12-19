import { z } from 'zod';
import { CATEGORIES, LOCATIONS, UNITS } from '../models/PantryItem.js';
import { STATUSES } from '../utils/expiry.js';
import {
  atLeastOneField,
  calendarDate,
  futureDate,
  name,
  positiveQuantity,
  quantity,
} from './common.js';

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

export const useItemSchema = z.object({ amount: positiveQuantity });

export const listItemsSchema = z.object({
  search: z.string().trim().max(80).optional(),
  category: z.enum(CATEGORIES, 'Unknown category').optional(),
  location: z.enum(LOCATIONS, 'Unknown location').optional(),
  status: z.enum(STATUSES, 'Unknown status').optional(),
  sort: z.enum(['expiry', '-expiry', 'name', '-created'], 'Unknown sort').default('expiry'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
