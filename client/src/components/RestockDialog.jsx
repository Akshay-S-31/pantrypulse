import { useState } from 'react';
import { getErrorMessage } from '../api/client.js';
import { isoDay } from '../utils/dates.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import Modal from './Modal.jsx';
import styles from './Modal.module.css';

// Asks for the new expiry date, which a shopping list entry does not have.
export default function RestockDialog({ item, onRestock, onClose }) {
  const [expiryDate, setExpiryDate] = useState(isoDay(7));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!expiryDate || expiryDate < isoDay()) {
      setError('Choose today or a later date');
      return;
    }
    setBusy(true);
    try {
      await onRestock(item, expiryDate);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={`Restock ${item.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <Field label="Expiry date on the new pack" error={error}>
          <input
            type="date"
            min={isoDay()}
            value={expiryDate}
            onChange={(event) => setExpiryDate(event.target.value)}
          />
        </Field>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            Add {item.quantity} {item.unit} to pantry
          </Button>
        </div>
      </form>
    </Modal>
  );
}
