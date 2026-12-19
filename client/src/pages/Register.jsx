import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api/client.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validateRegistration } from '../utils/validate.js';
import styles from './AuthPage.module.css';

export default function Register() {
  const { user, register } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateRegistration(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      await register(values);
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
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
          <h1>Create an account</h1>
          {formError && (
            <p className={styles.error} role="alert">
              {formError}
            </p>
          )}
          <Field label="Name" error={errors.name}>
            <input name="name" autoComplete="name" value={values.name} onChange={handleChange} />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
            />
          </Field>
          <Field label="Password (8 characters or more)" error={errors.password}>
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
            />
          </Field>
          <Button type="submit" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </Button>
          <p>
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
