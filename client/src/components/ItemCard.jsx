import { useState } from 'react';
import { formatDay } from '../utils/dates.js';
import { capitalise } from '../utils/options.js';
import Button from './Button.jsx';
import DaysStamp from './DaysStamp.jsx';
import styles from './ItemCard.module.css';
import StatusBadge from './StatusBadge.jsx';

export default function ItemCard({ item, onUse, onEdit, onDelete }) {
  const [amount, setAmount] = useState('1');
  const [busy, setBusy] = useState(false);

  async function handleUse(event) {
    event.preventDefault();
    setBusy(true);
    await onUse(item, Number(amount));
    setBusy(false);
  }

  return (
    <li className={styles.card}>
      <DaysStamp
        expiryDate={item.expiryDate}
        status={item.quantity === 0 ? 'used_up' : item.status}
      />

      <div className={styles.details}>
        <h2>{item.name}</h2>
        <p className={styles.quantity}>
          {item.quantity} {item.unit} <StatusBadge status={item.status} quantity={item.quantity} />
        </p>
        <p className={styles.meta}>
          {capitalise(item.category)}, {capitalise(item.location)}. Expires{' '}
          {formatDay(item.expiryDate)}
        </p>
        {item.notes && <p className={styles.meta}>{item.notes}</p>}
      </div>

      <div className={styles.actions}>
        {item.quantity > 0 && (
          <form className={styles.use} onSubmit={handleUse}>
            <label>
              <span className="sr-only">
                Amount of {item.name} to use, in {item.unit}
              </span>
              <input
                type="number"
                min="0.001"
                max={item.quantity}
                step="any"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </label>
            <Button type="submit" variant="secondary" disabled={busy}>
              Use<span className="sr-only"> {item.name}</span>
            </Button>
          </form>
        )}
        <Button variant="quiet" onClick={() => onEdit(item)}>
          Edit<span className="sr-only"> {item.name}</span>
        </Button>
        <Button variant="quiet" onClick={() => onDelete(item)}>
          Delete<span className="sr-only"> {item.name}</span>
        </Button>
      </div>
    </li>
  );
}
