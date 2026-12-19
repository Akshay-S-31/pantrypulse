import { daysUntil } from '../utils/dates.js';
import styles from './DaysStamp.module.css';

// The large "3 days left" block that leads every item.
export default function DaysStamp({ expiryDate, status }) {
  const days = daysUntil(expiryDate);
  const unit = Math.abs(days) === 1 ? 'day' : 'days';

  return (
    <p className={`${styles.stamp} ${styles[status]}`}>
      {days === 0 ? (
        <strong className={styles.today}>Today</strong>
      ) : (
        <>
          <strong>{Math.abs(days)}</strong> {unit} {days < 0 ? 'ago' : 'left'}
        </>
      )}
    </p>
  );
}
