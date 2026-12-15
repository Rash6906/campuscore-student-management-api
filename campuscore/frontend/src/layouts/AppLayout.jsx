import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3, Bell, ChevronRight, GraduationCap, LayoutDashboard, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen,
  Search, Settings, Sun, Terminal, UserPlus, Users, X, Pencil, Inbox,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useHealth } from '../context/HealthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConnectionStatus from '../components/ConnectionStatus.jsx';
import CommandSearch from '../components/CommandSearch.jsx';
import useOutsideClick from '../hooks/useOutsideClick.js';
import { api } from '../services/api.js';
import { buildActivity, timeAgo } from '../utils/helpers.js';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/register', label: 'Register Student', icon: UserPlus },
  { to: '/students', label: 'Student Directory', icon: Users },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/api-explorer', label: 'API Explorer', icon: Terminal },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const CRUMBS = { register: 'Register Student', students: 'Student Directory', analytics: 'Analytics', 'api-explorer': 'API Explorer', settings: 'Settings', edit: 'Edit' };
const COLLAPSE_KEY = 'campuscore-sidebar-collapsed';

function crumbsFor(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  const out = [{ label: 'Dashboard', to: '/' }];
  let path = '';
  parts.forEach((p, i) => {
    path += `/${p}`;
    const isId = /^\d+$/.test(p);
    out.push({ label: isId ? 'Profile' : CRUMBS[p] || 'Page', to: i === parts.length - 1 ? null : path });
  });
  return parts.length ? out : [{ label: 'Dashboard', to: null }];
}

function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ items: [], loading: false, error: null });
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useOutsideClick(ref, open, close);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (!next) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await api.listStudents({ limit: 20, sortBy: 'created_at', order: 'desc' });
      setState({ items: buildActivity(res.data, 5), loading: false, error: null });
    } catch (e) { setState({ items: [], loading: false, error: e }); }
  };

  return (
    <div className="menu-wrap" ref={ref}>
      <button className="icon-btn bordered" aria-label="Notifications" aria-expanded={open} onClick={toggle}>
        <Bell size={18} />
      </button>
      {open && (
        <div className="dropdown notif" role="menu">
          <div className="dropdown-head"><strong>Recent activity</strong><small>From your database</small></div>
          {state.loading && <p className="dropdown-note">Loading…</p>}
          {state.error && <p className="dropdown-note err">{state.error.message}</p>}
          {!state.loading && !state.error && state.items.length === 0 && (
            <div className="dropdown-empty"><Inbox size={22} /><p>No activity yet. Register a student to get started.</p></div>
          )}
          {state.items.map((a) => (
            <Link key={a.id} to={`/students/${a.student.id}`} className="dropdown-item" onClick={close}>
              <span className={`dot-icon ${a.type}`}>{a.type === 'registered' ? <UserPlus size={14} /> : <Pencil size={14} />}</span>
              <span className="list-main"><strong>{a.student.full_name}</strong><small>{a.type === 'registered' ? 'Registered' : 'Record updated'} · {timeAgo(a.at)}</small></span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ theme, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  const navigate = useNavigate();
  const toast = useToast();
  useOutsideClick(ref, open, close);
  return (
    <div className="menu-wrap" ref={ref}>
      <button className="profile-btn" aria-label="Profile menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="avatar sm">AD</span>
        <span className="profile-btn-text"><strong>Admin</strong><small>Administrator</small></span>
      </button>
      {open && (
        <div className="dropdown profile" role="menu">
          <div className="dropdown-head"><strong>CAMPUSCORE Admin</strong><small>admin@campuscore.local</small></div>
          <button className="dropdown-item" onClick={() => { close(); navigate('/settings'); }}><Settings size={16} /> Settings</button>
          <button className="dropdown-item" onClick={() => { close(); navigate('/api-explorer'); }}><Terminal size={16} /> API Explorer</button>
          <button className="dropdown-item" onClick={toggleTheme}>{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />} {theme === 'light' ? 'Dark' : 'Light'} theme</button>
          <button className="dropdown-item" onClick={() => { close(); toast.info('This demo has no sign-in. Close the tab to end your session.'); }}><LogOut size={16} /> Sign out</button>
        </div>
      )}
    </div>
  );
}

export default function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  const { status } = useHealth();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem(COLLAPSE_KEY) === '1'; } catch (e) { return false; } });
  const location = useLocation();
  const crumbs = crumbsFor(location.pathname);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => { try { localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0'); } catch (e) { /* ignore */ } }, [collapsed]);
  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);

  const apiLabel = status === 'offline' ? 'Offline' : status === 'checking' ? 'Checking' : 'Running';
  const dbLabel = status === 'online' ? 'Connected' : status === 'checking' ? 'Checking' : 'Disconnected';

  return (
    <div className={`shell ${collapsed ? 'is-collapsed' : ''}`}>
      <div className="aurora" aria-hidden="true"><span /><span /><span /></div>
      <a className="skip-link" href="#main">Skip to content</a>

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={22} /></div>
          <div className="brand-text">
            <div className="brand-name">CAMPUSCORE</div>
            <div className="brand-tag">Manage Students. Connect Data. Simplify Education.</div>
          </div>
          <button className="icon-btn drawer-close" aria-label="Close menu" onClick={() => setOpen(false)}><X size={18} /></button>
        </div>
        <nav className="nav" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} title={label} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={19} /><span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="status-mini">
            <div className="status-row"><span className={`dot dot-${status}`} /><span className="nav-label">API server</span><b className="nav-label">{apiLabel}</b></div>
            <div className="status-row"><span className={`dot dot-${status === 'online' ? 'online' : status === 'checking' ? 'checking' : 'offline'}`} /><span className="nav-label">MySQL</span><b className="nav-label">{dbLabel}</b></div>
          </div>
          <div className="user-card">
            <span className="avatar">AD</span>
            <div className="nav-label"><strong>CAMPUSCORE Admin</strong><small>Administrator</small></div>
          </div>
          <button className="collapse-btn" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}<span className="nav-label">Collapse</span>
          </button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="main-col">
        <header className="topbar">
          <button className="icon-btn menu-btn" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={`${c.label}-${i}`} className="crumb">
                {i > 0 && <ChevronRight size={14} />}
                {c.to ? <Link to={c.to}>{c.label}</Link> : <b aria-current="page">{c.label}</b>}
              </span>
            ))}
          </nav>
          <div className="topbar-right">
            <button className="search-trigger" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search size={16} /><span>Search students…</span><kbd>Ctrl K</kbd>
            </button>
            <div className="topbar-conn"><ConnectionStatus /></div>
            <NotificationMenu />
            <button className={`theme-switch ${theme}`} onClick={toggleTheme} role="switch" aria-checked={theme === 'dark'} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
              <span className="theme-knob">{theme === 'light' ? <Sun size={14} /> : <Moon size={14} />}</span>
            </button>
            <ProfileMenu theme={theme} toggleTheme={toggleTheme} />
          </div>
        </header>
        <main id="main" className="content">
          <div className="page" key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>

      <nav className="tabbar" aria-label="Quick navigation">
        <NavLink to="/" end className="tab"><LayoutDashboard size={20} /><span>Home</span></NavLink>
        <NavLink to="/students" className="tab"><Users size={20} /><span>Students</span></NavLink>
        <NavLink to="/register" className="tab tab-fab" aria-label="Register student"><UserPlus size={22} /></NavLink>
        <NavLink to="/analytics" className="tab"><BarChart3 size={20} /><span>Insights</span></NavLink>
        <button className="tab" onClick={() => setOpen(true)}><Menu size={20} /><span>More</span></button>
      </nav>

      <CommandSearch open={searchOpen} onClose={closeSearch} />
    </div>
  );
}
