import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api.js';

const HealthContext = createContext(null);

// status: 'checking' | 'online' | 'db-down' | 'offline'
export function HealthProvider({ children }) {
  const [state, setState] = useState({ status: 'checking', data: null, error: null, checkedAt: null });
  const alive = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.health();
      if (!alive.current) return data;
      const status = data?.database?.connected ? 'online' : 'db-down';
      setState({ status, data, error: null, checkedAt: new Date() });
      return data;
    } catch (error) {
      if (alive.current) setState({ status: 'offline', data: null, error, checkedAt: new Date() });
      return null;
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => { alive.current = false; clearInterval(timer); };
  }, [refresh]);

  const value = useMemo(() => ({ ...state, refresh }), [state, refresh]);
  return <HealthContext.Provider value={value}>{children}</HealthContext.Provider>;
}

export const useHealth = () => useContext(HealthContext);
