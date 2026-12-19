import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './AuthPage.module.css';

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Covers both a successful login and opening /login while already logged in.
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;

  const handleChange = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.email.trim() || !values.password) {
      setError('Enter your email and password');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(values);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.banner}>
          <p className={styles.brand}>PantryPulse</p>
          <p>Know what you have before it goes off.</p>
        </div>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h1>Log in</h1>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <Field label="Email">
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
            />
          </Field>
          <Field label="Password">
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
            />
          </Field>
          <Button type="submit" disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </Button>
          <p>
            New here? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
