import styles from './Button.module.css';

// variant: primary | secondary | danger | quiet
export default function Button({ variant = 'primary', type = 'button', ...props }) {
  return <button type={type} className={`${styles.button} ${styles[variant]}`} {...props} />;
}
