import { useHealth } from '../context/HealthContext.jsx';

const LABELS = {
  checking: 'Checking API...',
  online: 'API and MySQL online',
  'db-down': 'API online, MySQL down',
  offline: 'API offline',
};

export default function ConnectionStatus({ compact = false }) {
  const { status } = useHealth();
  return (
    <div className={`conn conn-${status}`} role="status" title={LABELS[status]}>
      <span className="conn-dot" />
      {!compact && <span className="conn-text">{LABELS[status]}</span>}
    </div>
  );
}
