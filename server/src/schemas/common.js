import { z } from 'zod';
import { startOfDay } from '../utils/expiry.js';

// Remove HTML tags and collapse whitespace. React already escapes output,
// so this is a second layer that keeps stored names clean.
export function cleanText(text) {
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Length is checked after cleaning, so "   " and "<b></b>" count as empty.
export const name = z
  .string('Name is required')
  .transform(cleanText)
  .pipe(z.string().min(1, 'Name is required').max(80, 'Name must be 80 characters or fewer'));

// Three decimals is enough for 0.125 kg and avoids floating point noise such as 0.30000000000000004.
const round = (value) => Math.round(value * 1000) / 1000;

export const quantity = z
  .number('Quantity must be a number')
  .min(0, 'Quantity cannot be negative')
  .max(100000, 'Quantity is too large')
  .transform(round);

export const positiveQuantity = quantity.refine((value) => value > 0, 'Must be greater than 0');

// Accepts "2026-01-31" or a full ISO timestamp and stores midnight UTC of that day.
export const calendarDate = z
  .union([z.iso.date(), z.iso.datetime()], 'Enter a valid date (YYYY-MM-DD)')
  .transform((value) => startOfDay(value));

export const futureDate = calendarDate.refine(
  (date) => date >= startOfDay(),
  'Expiry date cannot be in the past'
);

// For PATCH bodies: every field is optional, but at least one must be sent.
export const atLeastOneField = [
  (body) => Object.keys(body).length > 0,
  'Send at least one field to update',
];
