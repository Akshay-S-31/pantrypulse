import { z } from 'zod';
import { cleanText } from './common.js';

const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email'));

export const registerSchema = z.object({
  name: z
    .string('Name is required')
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(2, 'Name must be at least 2 characters')
        .max(50, 'Name must be 50 characters or fewer')
    ),
  email,
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters')
    // bcrypt only reads the first 72 bytes, so refuse anything longer.
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password must be 72 bytes or fewer'),
});

export const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
});
