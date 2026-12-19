import Button from './Button.jsx';
import styles from './States.module.css';

// The three things a data view can show instead of its data.

export function Loading({ label = 'Loading' }) {
  return (
    <div className={styles.state} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <p>{label}…</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className={styles.state} role="alert">
      <h2>Could not load this</h2>
      <p>{message}</p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className={styles.state}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
