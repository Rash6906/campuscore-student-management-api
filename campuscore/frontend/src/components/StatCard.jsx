import Card from './Card.jsx';
import useCountUp from '../hooks/useCountUp.js';
import { Sparkline } from './Charts.jsx';

export default function StatCard({ icon: Icon, label, value, hint, index = 0, spark, tone = 'blue' }) {
  const shown = useCountUp(value);
  return (
    <Card tilt spotlight className={`stat-card tone-${tone} ${spark ? 'has-spark' : ''} stagger`} style={{ '--i': index }}>
      <div className="stat-icon"><Icon size={20} /></div>
      <div className="stat-body">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{shown.toLocaleString('en-IN')}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      {spark && <div className="stat-spark"><Sparkline values={spark} /></div>}
    </Card>
  );
}
