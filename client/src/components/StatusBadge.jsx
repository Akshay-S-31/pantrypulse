import { STATUS_LABELS } from '../utils/options.js';
import styles from './StatusBadge.module.css';

// Always shows the status as text, so colour is never the only signal.
export default function StatusBadge({ status, quantity }) {
  if (quantity === 0) return <span className={`${styles.badge} ${styles.used_up}`}>Used up</span>;
  return <span className={`${styles.badge} ${styles[status]}`}>{STATUS_LABELS[status]}</span>;
}
