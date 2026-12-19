import { useState } from 'react';
import { getErrorMessage } from '../api/client.js';
import {
  createShopping,
  deleteShopping,
  listShopping,
  restockShopping,
  updateShopping,
} from '../api/shopping.js';
import Button from '../components/Button.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import RestockDialog from '../components/RestockDialog.jsx';
import ShoppingForm from '../components/ShoppingForm.jsx';
import { EmptyState, ErrorState, Loading } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { useFetch } from '../hooks/useFetch.js';
import styles from './ShoppingList.module.css';

export default function ShoppingList() {
  const { data: items, error, loading, refetch } = useFetch(listShopping);
  const showToast = useToast();
  // Which dialog is open: null, { type: 'restock', item } or { type: 'delete', item }
  const [dialog, setDialog] = useState(null);

  async function handleAdd(values) {
    await createShopping(values);
    showToast(`${values.name.trim()} added`);
    refetch();
  }

  async function handleToggle(item) {
    try {
      await updateShopping(item.id, { checked: !item.checked });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    refetch();
  }

  async function handleRestock(item, expiryDate) {
    await restockShopping(item.id, expiryDate);
    showToast(`${item.name} is back in your pantry`);
    setDialog(null);
    refetch();
  }

  async function handleDelete() {
    try {
      await deleteShopping(dialog.item.id);
      showToast(`${dialog.item.name} removed`);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    setDialog(null);
    refetch();
  }

  return (
    <>
      <h1>Shopping list</h1>
      <p className={styles.intro}>
        Tick an item to cross it off, or restock it to put it in your pantry as well.
      </p>

      <ShoppingForm onAdd={handleAdd} />

      {loading && <Loading label="Loading your list" />}
      {error && <ErrorState message={error} onRetry={refetch} />}
      {items && items.length === 0 && (
        <EmptyState title="Nothing to buy">
          <p>Items you use up in the pantry appear here by themselves.</p>
        </EmptyState>
      )}
      {items && items.length > 0 && (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={item.checked ? styles.checked : undefined}>
              <label>
                <input type="checkbox" checked={item.checked} onChange={() => handleToggle(item)} />
                <span className={styles.name}>{item.name}</span>
                <span className={styles.quantity}>
                  {item.quantity} {item.unit}
                </span>
              </label>
              {!item.checked && (
                <Button variant="secondary" onClick={() => setDialog({ type: 'restock', item })}>
                  Restock<span className="sr-only"> {item.name}</span>
                </Button>
              )}
              <Button variant="quiet" onClick={() => setDialog({ type: 'delete', item })}>
                Delete<span className="sr-only"> {item.name}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}

      {dialog?.type === 'restock' && (
        <RestockDialog
          item={dialog.item}
          onRestock={handleRestock}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.item.name}?`}
          message="This removes it from your shopping list. Your pantry does not change."
          confirmLabel="Delete entry"
          onConfirm={handleDelete}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
