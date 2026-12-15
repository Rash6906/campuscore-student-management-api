import { Moon, RefreshCw, Sun } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import ConnectionStatus from '../components/ConnectionStatus.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useHealth } from '../context/HealthContext.jsx';
import { api } from '../services/api.js';
import { formatDateTime } from '../utils/helpers.js';

const Row = ({ label, value }) => (<div className="kv"><span>{label}</span><strong>{value ?? '-'}</strong></div>);

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { status, data, checkedAt, refresh } = useHealth();
  const db = data?.database;

  return (
    <>
      <PageHeader eyebrow="Settings" title="The Control Room" subtitle="Appearance, system connections and application details." />
      <div className="grid-2">
        <Card>
          <h3 className="card-title display-sm">Look &amp; Feel</h3>
          <p className="card-sub">Your choice is remembered on this device.</p>
          <div className="theme-options" role="radiogroup" aria-label="Theme">
            {[['light', 'Light', Sun], ['dark', 'Dark', Moon]].map(([value, label, Icon]) => (
              <button key={value} role="radio" aria-checked={theme === value} className={`theme-option ${theme === value ? 'selected' : ''}`} onClick={() => setTheme(value)}>
                <Icon size={18} /> {label}
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <h3 className="card-title display-sm">Your Identity</h3>
          <Row label="Name" value="CAMPUSCORE Administrator" />
          <Row label="Role" value="System administrator" />
          <Row label="Access" value="Full student record management" />
        </Card>
        <Card>
          <div className="card-title-row">
            <h3 className="card-title display-sm">Server Heartbeat</h3>
            <Button variant="secondary" icon={RefreshCw} onClick={refresh}>Recheck</Button>
          </div>
          <Row label="Status" value={<ConnectionStatus />} />
          <Row label="Base URL" value={api.baseUrl} />
          <Row label="Port" value={data?.server?.port} />
          <Row label="Node.js" value={data?.server?.nodeVersion} />
          <Row label="Uptime" value={data?.server ? `${data.server.uptimeSeconds} s` : '-'} />
          <Row label="Last checked" value={checkedAt ? formatDateTime(checkedAt) : '-'} />
        </Card>
        <Card>
          <h3 className="card-title display-sm">Data Vault</h3>
          <Row label="Connection" value={db ? (db.connected ? 'Connected' : `Disconnected (${db.error || 'unknown'})`) : status === 'offline' ? 'Unknown (API offline)' : 'Checking...'} />
          <Row label="Host" value={db ? `${db.host}:${db.port}` : '-'} />
          <Row label="Database" value={db?.name} />
          <Row label="MySQL version" value={db?.version} />
          <Row label="Latency" value={db?.latencyMs !== undefined ? `${db.latencyMs} ms` : '-'} />
        </Card>
        <Card className="span-all">
          <h3 className="card-title display-sm">About CAMPUSCORE</h3>
          <Row label="Name" value="CAMPUSCORE" />
          <Row label="Version" value="1.0.0" />
          <Row label="Tagline" value="Manage Students. Connect Data. Simplify Education." />
          <Row label="Stack" value="React 18, Vite, Express, MySQL" />
        </Card>
      </div>
    </>
  );
}
