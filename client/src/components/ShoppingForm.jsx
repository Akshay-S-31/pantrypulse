import { useState } from 'react';
import { getErrorMessage, getFieldErrors } from '../api/client.js';
import { UNITS } from '../utils/options.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import styles from './ShoppingForm.module.css';
import { useToast } from './Toast.jsx';

const EMPTY = { name: '', quantity: '1', unit: 'pcs' };

export default function ShoppingForm({ onAdd }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const showToast = useToast();

  const handleChange = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    const found = {};
    if (!values.name.trim()) found.name = 'Name is required';
    if (!(Number(values.quantity) > 0)) found.quantity = 'Enter more than 0';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      await onAdd({ ...values, quantity: Number(values.quantity) });
      setValues(EMPTY);
    } catch (error) {
      setErrors(getFieldErrors(error));
      showToast(getErrorMessage(error), 'error');
    }
    setBusy(false);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Field label="Item to buy" error={errors.name}>
        <input name="name" maxLength={80} value={values.name} onChange={handleChange} />
      </Field>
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
      <Button type="submit" disabled={busy}>
        Add to list
      </Button>
    </form>
  );
}
