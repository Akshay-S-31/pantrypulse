import mongoose from 'mongoose';
import { toJSON } from './toJSON.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    // select: false keeps the hash out of every query that does not ask for it.
    passwordHash: { type: String, required: true, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      ...toJSON,
      // select: false does not apply to a document we have just created, so remove it here too.
      transform(doc, ret) {
        delete ret.passwordHash;
        return toJSON.transform(doc, ret);
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
