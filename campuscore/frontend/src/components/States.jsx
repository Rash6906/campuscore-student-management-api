import { Inbox, WifiOff, DatabaseZap, ServerCrash, RefreshCw } from 'lucide-react';
import Button from './Button.jsx';

export function Skeleton({ height = 16, width = '100%', radius = 8, style }) {
  return <div className="skeleton" style={{ height, width, borderRadius: radius, ...style }} aria-hidden="true" />;
}

export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="state">
      <div className="state-icon"><Icon size={26} /></div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

const ERROR_ICONS = { network: WifiOff, timeout: WifiOff, database: DatabaseZap, server: ServerCrash };

export function ErrorState({ error, onRetry }) {
  const Icon = ERROR_ICONS[error?.kind] || ServerCrash;
  const title =
    error?.kind === 'network' ? 'Backend not reachable'
    : error?.kind === 'database' ? 'Database unavailable'
    : error?.kind === 'timeout' ? 'Request timed out'
    : 'Something went wrong';
  return (
    <div className="state state-error" role="alert">
      <div className="state-icon"><Icon size={26} /></div>
      <h3>{title}</h3>
      <p>{error?.message}</p>
      {onRetry && <Button variant="secondary" icon={RefreshCw} onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="stack" style={{ padding: 16 }}>
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} height={38} />)}
    </div>
  );
}
