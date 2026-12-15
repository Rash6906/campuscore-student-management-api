import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Loads every student from the backend (used by Dashboard and Analytics).
export default function useAllStudents() {
  const [state, setState] = useState({ students: [], total: 0, loading: true, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await api.listAllStudents();
      setState({ students: res.data, total: res.pagination.total, loading: false, error: null });
    } catch (error) {
      setState({ students: [], total: 0, loading: false, error });
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}
