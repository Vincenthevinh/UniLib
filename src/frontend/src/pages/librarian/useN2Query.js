import { useCallback, useEffect, useRef, useState } from 'react';
import { formatBusinessError } from '../../api/businessErrors.js';

// Imperative hook for shared loading/data/error state. Latest request wins for UI state.
// Mutation buttons should remain disabled while loading; do not auto-retry mutations.
export function useN2Query(operation) {
  const operationRef = useRef(operation);
  const generation = useRef(0);
  const mounted = useRef(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => { operationRef.current = operation; }, [operation]);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; generation.current += 1; };
  }, []);
  const execute = useCallback(async (...args) => {
    const id = ++generation.current;
    if (mounted.current) { setLoading(true); setError(null); }
    try {
      const result = await operationRef.current(...args);
      if (mounted.current && generation.current === id) setData(result);
      return result;
    } catch (failure) {
      if (mounted.current && generation.current === id && failure?.name !== 'AbortError') setError(failure);
      throw failure;
    } finally {
      if (mounted.current && generation.current === id) setLoading(false);
    }
  }, []);
  const reset = useCallback(() => {
    generation.current += 1;
    setData(null); setError(null); setLoading(false);
  }, []);
  return { execute, reset, data, error, errorMessage: error ? formatBusinessError(error) : '', loading };
}
export default useN2Query;
