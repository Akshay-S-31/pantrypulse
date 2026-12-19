import { NavLink, Outlet } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './Layout.module.css';
import { useToast } from './Toast.jsx';

const LINKS = [
  { to: '/', label: 'Dashboard' },
  { to: '/pantry', label: 'Pantry' },
  { to: '/shopping', label: 'Shopping list' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const showToast = useToast();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    }
  }

  return (
    <>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={styles.bar}>
          <span className={styles.brand}>PantryPulse</span>
          <nav aria-label="Main" className={styles.nav}>
            {LINKS.map(({ to, label }) => (
              // NavLink adds the "active" class and aria-current="page" by itself.
              <NavLink key={to} to={to} end>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className={styles.account}>
            <span className={styles.user}>{user.name}</span>
            <button type="button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main id="main" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}
