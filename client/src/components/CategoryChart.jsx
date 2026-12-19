import { capitalise } from '../utils/options.js';
import styles from './CategoryChart.module.css';

// A horizontal bar chart in plain CSS. Each row also shows its number as text.
export default function CategoryChart({ counts }) {
  const largest = Math.max(...counts.map(({ count }) => count));

  return (
    <ul className={styles.chart}>
      {counts.map(({ category, count }) => (
        <li key={category}>
          <span>{capitalise(category)}</span>
          <span className={styles.track} aria-hidden="true">
            <span className={styles.bar} style={{ width: `${(count / largest) * 100}%` }} />
          </span>
          <span className={styles.count}>{count}</span>
        </li>
      ))}
    </ul>
  );
}
