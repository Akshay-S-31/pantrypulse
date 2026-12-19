import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client.js';

// Runs `load` on mount and whenever it changes. Wrap `load` in useCallback, or define it
// outside the component, so that it does not change on every render.
// `loading` is only true until the first result, so later refetches do not flash a spinner.
export function useFetch(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // If filters change while a request is in flight, ignore the older response.
    let ignore = false;
    load()
      .then((data) => {
        if (!ignore) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (!ignore) setState({ data: null, error: getErrorMessage(error), loading: false });
      });
    return () => {
      ignore = true;
    };
  }, [load, version]);

  const refetch = useCallback(() => setVersion((current) => current + 1), []);

  return { ...state, refetch };
}
