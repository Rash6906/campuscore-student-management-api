import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, CornerDownLeft, LayoutDashboard, Search, Settings, Terminal, UserPlus, Users } from 'lucide-react';
import { api } from '../services/api.js';
import useDebounce from '../hooks/useDebounce.js';
import { initials } from '../utils/helpers.js';

const PAGES = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/register', label: 'Register Student', icon: UserPlus },
  { to: '/students', label: 'Student Directory', icon: Users },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/api-explorer', label: 'API Explorer', icon: Terminal },
  { to: '/settings', label: 'Settings', icon: Settings },
];

// Quick search: jump to a page or look up a student in MySQL by name, roll number or email.
export default function CommandSearch({ open, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [q, setQ] = useState('');
  const [state, setState] = useState({ rows: [], loading: false, error: null });
  const term = useDebounce(q.trim(), 250);

  useEffect(() => {
    if (!open) return undefined;
    setQ(''); setState({ rows: [], loading: false, error: null });
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !term) { setState({ rows: [], loading: false, error: null }); return undefined; }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    api.listStudents({ search: term, limit: 6, sortBy: 'full_name', order: 'asc' })
      .then((res) => { if (!cancelled) setState({ rows: res.data, loading: false, error: null }); })
      .catch((e) => { if (!cancelled) setState({ rows: [], loading: false, error: e }); });
    return () => { cancelled = true; };
  }, [term, open]);

  if (!open) return null;
  const go = (to) => { onClose(); navigate(to); };
  const pages = PAGES.filter((p) => !q || p.label.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="modal-backdrop search-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="search-panel" role="dialog" aria-modal="true" aria-label="Search CAMPUSCORE">
        <div className="search-input">
          <Search size={18} />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search students or jump to a page…" aria-label="Search" />
          <kbd>Esc</kbd>
        </div>
        <div className="search-results">
          {term && (
            <div className="search-group">
              <small className="group-label">Students</small>
              {state.loading && <p className="search-note">Searching the database…</p>}
              {state.error && <p className="search-note err">{state.error.message}</p>}
              {!state.loading && !state.error && state.rows.length === 0 && <p className="search-note">No student matches “{term}”.</p>}
              {state.rows.map((s) => (
                <button key={s.id} className="search-row" onClick={() => go(`/students/${s.id}`)}>
                  <span className="avatar">{initials(s.full_name)}</span>
                  <span className="list-main"><strong>{s.full_name}</strong><small>{s.roll_number} · {s.email}</small></span>
                  <CornerDownLeft size={14} />
                </button>
              ))}
            </div>
          )}
          {pages.length > 0 && <div className="search-group">
            <small className="group-label">Pages</small>
            {pages.map(({ to, label, icon: Icon }) => (
              <button key={to} className="search-row" onClick={() => go(to)}>
                <span className="dot-icon page"><Icon size={15} /></span>
                <span className="list-main"><strong>{label}</strong></span>
                <CornerDownLeft size={14} />
              </button>
            ))}
          </div>}
        </div>
      </div>
    </div>
  );
}
