import { useEffect, useId, useRef } from 'react';
import styles from './Modal.module.css';

// The native <dialog> gives us the focus trap, Escape to close and the backdrop for free.
// Render it only while it should be open.
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleCancel(event) {
    event.preventDefault(); // let React remove the dialog instead of the browser
    onClose();
  }

  return (
    <dialog ref={ref} className={styles.modal} aria-labelledby={titleId} onCancel={handleCancel}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}
