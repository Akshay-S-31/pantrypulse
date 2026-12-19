// Allowed values, matching the enums in server/src/models/PantryItem.js.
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
export const STATUS_LABELS = {
  fresh: 'Fresh',
  expiring_soon: 'Expiring soon',
  expired: 'Expired',
};

export const capitalise = (text) => text[0].toUpperCase() + text.slice(1);
