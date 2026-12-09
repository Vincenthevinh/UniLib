import { useCallback, useEffect, useRef, useState } from 'react';
import { formatBusinessError } from '../api/businessErrors.js';
export function useN4Query(operation) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const generation = useRef(0);
  const reload = useCallback(async () => {
    const id = ++generation.current;
    setState({ data: null, loading: true, error: '' });
    try {
      const data = await operation();
      if (generation.current === id) setState({ data, loading: false, error: '' });
    } catch (err) {
      if (generation.current === id) setState({ data: null, loading: false, error: formatBusinessError(err) });
    }
  }, [operation]);
  useEffect(() => { void reload(); return () => { generation.current += 1; }; }, [reload]);
  return { ...state, reload };
}
