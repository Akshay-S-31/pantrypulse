import { useCallback } from 'react';
import { listPantry } from '../api/pantry.js';
import { useDebounce } from './useDebounce.js';
import { useFetch } from './useFetch.js';

// Loads one page of pantry items and reloads when a filter changes.
export function usePantry({ search, category, location, status, sort, page }) {
  const debouncedSearch = useDebounce(search, 300);

  const load = useCallback(
    () => listPantry({ search: debouncedSearch, category, location, status, sort, page }),
    [debouncedSearch, category, location, status, sort, page]
  );

  return useFetch(load);
}
