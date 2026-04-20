import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

/**
 * Generic hook for API calls with loading/error state.
 * Usage:
 *   const { run, loading, data, error } = useApi(analyzeResume);
 *   await run({ resume_text: '...' });
 */
export function useApi(apiFn, options = {}) {
  const { onSuccess, onError, successMessage } = options;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const run = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFn(...args);
      const result = res.data;
      setData(result);
      if (successMessage) toast.success(successMessage);
      onSuccess?.(result);
      return result;
    } catch (err) {
      const msg = err.message || 'Something went wrong';
      setError(msg);
      toast.error(msg);
      onError?.(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [apiFn, onSuccess, onError, successMessage]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { run, loading, data, error, reset };
}

/**
 * Hook for paginated list fetching.
 */
export function usePaginatedApi(apiFn) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetch = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const currentPage = reset ? 1 : page;
      const res = await apiFn({ page: currentPage });
      const newItems = res.data.results || res.data;
      setItems((prev) => reset ? newItems : [...prev, ...newItems]);
      setHasMore(!!res.data.next);
      if (!reset) setPage((p) => p + 1);
      else setPage(2);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [apiFn, page]);

  return { items, loading, hasMore, fetch, setItems };
}
