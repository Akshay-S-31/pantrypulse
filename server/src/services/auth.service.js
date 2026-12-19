import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const SALT_ROUNDS = 10;

// Duplicate emails are caught by the unique index, which also covers two requests at once.
export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  return User.create({ name, email, passwordHash });
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  // Same message for both cases, so the response does not reveal which emails exist.
  if (!valid) throw new ApiError(401, 'Incorrect email or password');
  return user;
}

export async function getUserById(id) {
  const user = await User.findById(id);
  if (!user) throw new ApiError(401, 'Please log in');
  return user;
}
