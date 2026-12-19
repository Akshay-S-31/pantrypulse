import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5001),
  MONGO_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_EXPIRES_DAYS: z.coerce.number().positive().default(7),
  CLIENT_ORIGIN: z.url().default('http://localhost:5173'),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
});

const result = envSchema.safeParse(process.env);

// Fail at startup with a readable message instead of failing later on first use.
if (!result.success) {
  const problems = result.error.issues.map(
    (issue) => `  ${issue.path.join('.')}: ${issue.message}`
  );
  throw new Error(`Invalid environment variables (see .env.example):\n${problems.join('\n')}`);
}

export const env = result.data;
