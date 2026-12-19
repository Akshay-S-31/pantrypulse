import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States.jsx';

export default function NotFound() {
  return (
    <main>
      <EmptyState title="Page not found">
        <p>
          That address does not exist. <Link to="/">Go to the dashboard</Link>
        </p>
      </EmptyState>
    </main>
  );
}
