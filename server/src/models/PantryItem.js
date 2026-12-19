import mongoose from 'mongoose';
import { getStatus } from '../utils/expiry.js';
import { toJSON } from './toJSON.js';

export const CATEGORIES = [
  'produce',
  'dairy',
  'meat',
  'grains',
  'canned',
  'frozen',
  'beverages',
  'snacks',
  'condiments',
  'other',
];
export const UNITS = ['pcs', 'g', 'kg', 'ml', 'l', 'pack'];
export const LOCATIONS = ['pantry', 'fridge', 'freezer'];

const pantryItemSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, enum: UNITS, required: true },
    expiryDate: { type: Date, required: true },
    location: { type: String, enum: LOCATIONS, required: true },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
    autoRestock: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON }
);

// Computed on read, because it changes as days pass even when the document does not.
pantryItemSchema.virtual('status').get(function () {
  return getStatus(this.expiryDate);
});

pantryItemSchema.index({ owner: 1, expiryDate: 1 });
pantryItemSchema.index({ name: 'text' });

export const PantryItem = mongoose.model('PantryItem', pantryItemSchema);
