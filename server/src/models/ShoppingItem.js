import mongoose from 'mongoose';
import { UNITS } from './PantryItem.js';
import { toJSON } from './toJSON.js';

const shoppingItemSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
    quantity: { type: Number, required: true, min: 0, default: 1 },
    unit: { type: String, enum: UNITS, required: true, default: 'pcs' },
    checked: { type: Boolean, default: false },
    // Set when the entry was added automatically because a pantry item ran out.
    sourceItem: { type: mongoose.Schema.Types.ObjectId, ref: 'PantryItem' },
  },
  { timestamps: true, toJSON }
);

export const ShoppingItem = mongoose.model('ShoppingItem', shoppingItemSchema);
