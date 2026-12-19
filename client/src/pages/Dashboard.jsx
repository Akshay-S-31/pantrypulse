import { Link } from 'react-router-dom';
import { getSummary } from '../api/dashboard.js';
import CategoryChart from '../components/CategoryChart.jsx';
import DaysStamp from '../components/DaysStamp.jsx';
import { EmptyState, ErrorState, Loading } from '../components/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { capitalise, STATUS_LABELS } from '../utils/options.js';
import styles from './Dashboard.module.css';

const CARDS = [
  { status: 'expired', hint: 'Past its date' },
  { status: 'expiring_soon', hint: 'Within 3 days' },
  { status: 'fresh', hint: 'More than 3 days left' },
];

export default function Dashboard() {
  const { data, error, loading, refetch } = useFetch(getSummary);

  return (
    <>
      <h1>Dashboard</h1>
      {loading && <Loading label="Loading your summary" />}
      {error && <ErrorState message={error} onRetry={refetch} />}
      {data && <Summary {...data} />}
    </>
  );
}

function Summary({ statusCounts, categoryCounts, soonestExpiring }) {
  if (categoryCounts.length === 0) {
    return (
      <EmptyState title="Nothing in stock yet">
        <p>
          <Link to="/pantry">Add your first item</Link> to see what needs eating first.
        </p>
      </EmptyState>
    );
  }

  return (
    <>
      <ul className={styles.cards}>
        {CARDS.map(({ status, hint }) => (
          <li key={status}>
            <Link to={`/pantry?status=${status}`} className={`${styles.card} ${styles[status]}`}>
              <strong>{statusCounts[status]}</strong>
              <span className={styles.label}>{STATUS_LABELS[status]}</span>
              <span>{hint}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.columns}>
        <section className={styles.panel} aria-labelledby="soonest">
          <h2 id="soonest">Use these first</h2>
          {soonestExpiring.length === 0 && <p>Everything in stock is already past its date.</p>}
          <ul className={styles.soonest}>
            {soonestExpiring.map((item) => (
              <li key={item.id}>
                <DaysStamp expiryDate={item.expiryDate} status={item.status} />
                <div>
                  <p className={styles.name}>{item.name}</p>
                  <p>
                    {item.quantity} {item.unit}, {capitalise(item.location)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.panel} aria-labelledby="categories">
          <h2 id="categories">Items per category</h2>
          <CategoryChart counts={categoryCounts} />
        </section>
      </div>
    </>
  );
}
