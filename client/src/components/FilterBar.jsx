import { CATEGORIES, capitalise, LOCATIONS, STATUS_LABELS } from '../utils/options.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import styles from './FilterBar.module.css';

// Controlled by the page: `filters` holds the values, `onChange` receives only what changed.
export default function FilterBar({ filters, onChange }) {
  const handleChange = (event) => onChange({ [event.target.name]: event.target.value });
  const { search, category, location, status, sort } = filters;
  const isFiltered = Boolean(search || category || location || status);

  return (
    <div role="search" className={styles.bar}>
      <Field label="Search">
        <input
          name="search"
          type="search"
          placeholder="Item name"
          maxLength={80}
          value={search}
          onChange={handleChange}
        />
      </Field>
      <Field label="Category">
        <select name="category" value={category} onChange={handleChange}>
          <option value="">All categories</option>
          {CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {capitalise(value)}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Location">
        <select name="location" value={location} onChange={handleChange}>
          <option value="">All locations</option>
          {LOCATIONS.map((value) => (
            <option key={value} value={value}>
              {capitalise(value)}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Status">
        <select name="status" value={status} onChange={handleChange}>
          <option value="">Any status</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Sort by">
        <select name="sort" value={sort} onChange={handleChange}>
          <option value="expiry">Expiring first</option>
          <option value="-expiry">Expiring last</option>
          <option value="name">Name</option>
          <option value="-created">Recently added</option>
        </select>
      </Field>
      {isFiltered && (
        <Button
          variant="quiet"
          onClick={() => onChange({ search: '', category: '', location: '', status: '' })}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}
