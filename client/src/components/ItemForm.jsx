import { useState } from 'react';
import { getErrorMessage, getFieldErrors } from '../api/client.js';
import { isoDay } from '../utils/dates.js';
import { CATEGORIES, capitalise, LOCATIONS, UNITS } from '../utils/options.js';
import { validateItem } from '../utils/validate.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import styles from './ItemForm.module.css';
import modalStyles from './Modal.module.css';

const EMPTY = {
  name: '',
  category: 'produce',
  quantity: '1',
  unit: 'pcs',
  expiryDate: '',
  location: 'pantry',
  notes: '',
  autoRestock: true,
};

// Pick only the editable fields, in the shape the inputs need.
function toFormValues(item) {
  const values = Object.fromEntries(Object.keys(EMPTY).map((key) => [key, item[key]]));
  return { ...values, quantity: String(item.quantity), expiryDate: item.expiryDate.slice(0, 10) };
}

// Adds a new item, or edits `item` when it is given. `onSubmit` does the API call.
export default function ItemForm({ item, onSubmit, onCancel }) {
  const isNew = !item;
  const [values, setValues] = useState(isNew ? EMPTY : toFormValues(item));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  function handleChange({ target }) {
    const value = target.type === 'checkbox' ? target.checked : target.value;
    setValues({ ...values, [target.name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateItem(values, { isNew });
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      await onSubmit({ ...values, quantity: Number(values.quantity) });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
      <div className={styles.grid}>
        <div className={styles.wide}>
          <Field label="Name" error={errors.name}>
            <input name="name" maxLength={80} value={values.name} onChange={handleChange} />
          </Field>
        </div>
        <Field label="Quantity" error={errors.quantity}>
          <input
            name="quantity"
            type="number"
            min="0"
            step="any"
            value={values.quantity}
            onChange={handleChange}
          />
        </Field>
        <Field label="Unit" error={errors.unit}>
          <select name="unit" value={values.unit} onChange={handleChange}>
            {UNITS.map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </select>
        </Field>
        <Field label="Category" error={errors.category}>
          <select name="category" value={values.category} onChange={handleChange}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {capitalise(category)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Location" error={errors.location}>
          <select name="location" value={values.location} onChange={handleChange}>
            {LOCATIONS.map((location) => (
              <option key={location} value={location}>
                {capitalise(location)}
              </option>
            ))}
          </select>
        </Field>
        <div className={styles.wide}>
          <Field label="Expiry date" error={errors.expiryDate}>
            <input
              name="expiryDate"
              type="date"
              min={isNew ? isoDay() : undefined}
              value={values.expiryDate}
              onChange={handleChange}
            />
          </Field>
        </div>
        <div className={styles.wide}>
          <Field label="Notes (optional)" error={errors.notes}>
            <textarea
              name="notes"
              rows={2}
              maxLength={300}
              value={values.notes}
              onChange={handleChange}
            />
          </Field>
        </div>
        <label className={`${styles.wide} ${styles.checkbox}`}>
          <input
            name="autoRestock"
            type="checkbox"
            checked={values.autoRestock}
            onChange={handleChange}
          />
          Add to my shopping list when it runs out
        </label>
      </div>
      <div className={modalStyles.actions}>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {isNew ? 'Add item' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
