import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { consumeItem, createItem, deleteItem, updateItem } from '../api/pantry.js';
import Button from '../components/Button.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import FilterBar from '../components/FilterBar.jsx';
import ItemCard from '../components/ItemCard.jsx';
import ItemForm from '../components/ItemForm.jsx';
import Modal from '../components/Modal.jsx';
import Pagination from '../components/Pagination.jsx';
import { EmptyState, ErrorState, Loading } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { usePantry } from '../hooks/usePantry.js';
import styles from './Pantry.module.css';

export default function Pantry() {
  // Filters live in the URL, so a refresh keeps them and the dashboard can link to them.
  const [params, setParams] = useSearchParams();
  const filters = {
    search: params.get('search') ?? '',
    category: params.get('category') ?? '',
    location: params.get('location') ?? '',
    status: params.get('status') ?? '',
    sort: params.get('sort') ?? 'expiry',
    page: Number(params.get('page') ?? 1),
  };

  const { data, error, loading, refetch } = usePantry(filters);
  const showToast = useToast();
  // Which dialog is open: null, { type: 'form', item? } or { type: 'delete', item }
  const [dialog, setDialog] = useState(null);

  function updateFilters(changes) {
    // Any filter change goes back to page 1, unless the change is the page itself.
    const next = { ...filters, page: 1, ...changes };
    const filled = Object.entries(next).filter(([, value]) => value);
    setParams(Object.fromEntries(filled), { replace: true });
  }

  // Deleting the last item on the last page leaves us past the end, so step back.
  const totalPages = data?.meta.totalPages ?? 0;
  useEffect(() => {
    if (totalPages > 0 && filters.page > totalPages) updateFilters({ page: totalPages });
  });

  async function handleSave(values) {
    if (dialog.item) await updateItem(dialog.item.id, values);
    else await createItem(values);
    showToast(dialog.item ? 'Changes saved' : `${values.name.trim()} added`);
    setDialog(null);
    refetch();
  }

  async function handleDelete() {
    try {
      await deleteItem(dialog.item.id);
      showToast(`${dialog.item.name} deleted`);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    setDialog(null);
    refetch();
  }

  async function handleUse(item, amount) {
    try {
      const result = await consumeItem(item.id, amount);
      showToast(
        result.addedToShoppingList
          ? `${item.name} is used up and on your shopping list`
          : `Used ${amount} ${item.unit} of ${item.name}`
      );
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    refetch();
  }

  return (
    <>
      <div className={styles.heading}>
        <h1>Pantry</h1>
        <Button onClick={() => setDialog({ type: 'form' })}>Add item</Button>
      </div>

      <FilterBar filters={filters} onChange={updateFilters} />

      {loading && <Loading label="Loading your pantry" />}
      {error && <ErrorState message={error} onRetry={refetch} />}
      {data && data.items.length === 0 && <NoItems filters={filters} />}
      {data && data.items.length > 0 && (
        <>
          <p className={styles.total} aria-live="polite">
            {data.meta.total} {data.meta.total === 1 ? 'item' : 'items'}
          </p>
          <ul className={styles.list}>
            {data.items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onUse={handleUse}
                onEdit={() => setDialog({ type: 'form', item })}
                onDelete={() => setDialog({ type: 'delete', item })}
              />
            ))}
          </ul>
          <Pagination
            page={data.meta.page}
            totalPages={totalPages}
            onChange={(page) => updateFilters({ page })}
          />
        </>
      )}

      {dialog?.type === 'form' && (
        <Modal
          title={dialog.item ? `Edit ${dialog.item.name}` : 'Add item'}
          onClose={() => setDialog(null)}
        >
          <ItemForm item={dialog.item} onSubmit={handleSave} onCancel={() => setDialog(null)} />
        </Modal>
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.item.name}?`}
          message="This removes it from your pantry for good."
          confirmLabel="Delete item"
          onConfirm={handleDelete}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}

function NoItems({ filters }) {
  const { search, category, location, status } = filters;
  if (search || category || location || status) {
    return (
      <EmptyState title="No matching items">
        <p>Try another search, or clear the filters.</p>
      </EmptyState>
    );
  }
  return (
    <EmptyState title="Your pantry is empty">
      <p>Use “Add item” to log the first thing in your kitchen.</p>
    </EmptyState>
  );
}
