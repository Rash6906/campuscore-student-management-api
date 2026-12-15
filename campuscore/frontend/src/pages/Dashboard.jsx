import { Link } from 'react-router-dom';
import {
  Activity, ArrowUpRight, Building2, CalendarPlus, Compass, Database, GraduationCap, Layers, Pencil, Radio, Server, Sparkles,
  Terminal, TrendingUp, UserCheck, UserPlus, Users, Waves,
} from 'lucide-react';
import Card from '../components/Card.jsx';
import SectionTitle from '../components/SectionTitle.jsx';
import StatCard from '../components/StatCard.jsx';
import ConnectionStatus from '../components/ConnectionStatus.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { DonutPanel, TrendChart, YearRings } from '../components/Charts.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/States.jsx';
import useAllStudents from '../hooks/useAllStudents.js';
import { useHealth } from '../context/HealthContext.jsx';
import { buildActivity, countBy, greeting, initials, monthlyTrend, newInLastDays, sparkValues, timeAgo } from '../utils/helpers.js';

export default function Dashboard() {
  const { students, total, loading, error, reload } = useAllStudents();
  const { status, data: health } = useHealth();

  if (error) return (<><PageHeader eyebrow="Command Center" title="The Campus Pulse" /><ErrorState error={error} onRetry={reload} /></>);

  const departments = countBy(students, 'department');
  const years = countBy(students, 'academic_year').sort((a, b) => a.name.localeCompare(b.name));
  const trend = monthlyTrend(students, 6);
  const spark = sparkValues(students, 8);
  const activity = buildActivity(students, 6);
  const recent = students.slice(0, 5);
  const empty = !loading && total === 0;

  return (
    <>
      <Card spotlight className="hero">
        <div className="hero-orbs" aria-hidden="true"><i /><i /><i /></div>
        <div className="hero-copy">
          <span className="eyebrow on-dark"><i />Command Center</span>
          <h1 className="display hero-title">{greeting()}, welcome to <em>CAMPUSCORE</em></h1>
          <p>Here&apos;s an overview of your student management system.</p>
        </div>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/register"><UserPlus size={16} /> Register student</Link>
          <Link className="btn btn-secondary" to="/students"><Users size={16} /> Open directory</Link>
        </div>
      </Card>

      {loading ? (
        <div className="grid-4">{[0, 1, 2, 3].map((i) => <Card key={i}><Skeleton height={72} /></Card>)}</div>
      ) : (
        <div className="grid-4">
          <StatCard index={0} tone="blue" icon={GraduationCap} label="Total Students" value={total} hint="Records in MySQL" spark={spark} />
          <StatCard index={1} tone="teal" icon={UserCheck} label="Active Students" value={total} hint="All enrolled records" />
          <StatCard index={2} tone="violet" icon={Building2} label="Departments" value={departments.length} hint="With at least one student" />
          <StatCard index={3} tone="amber" icon={CalendarPlus} label="New Registrations" value={newInLastDays(students, 30)} hint="Last 30 days" />
        </div>
      )}

      {empty ? (
        <Card>
          <EmptyState icon={GraduationCap} title="Your campus is a blank canvas" text="Register your first student and the charts, trends and activity feed will bloom right here."
            action={<Link className="btn btn-primary" to="/register"><UserPlus size={16} /> Register student</Link>} />
        </Card>
      ) : (
        <>
          <div className="grid-2-1">
            <Card spotlight className="chart-card stagger" style={{ '--i': 4 }}>
              <SectionTitle icon={Waves} title="Enrolment Tide" sub="New students per month · last 6 months" />
              {loading ? <Skeleton height={280} /> : <TrendChart data={trend} fill />}
            </Card>
            <Card spotlight className="stagger" style={{ '--i': 5 }}>
              <SectionTitle icon={Layers} title="Department Constellation" sub="Where your students belong" />
              {loading ? <Skeleton height={280} /> : <DonutPanel data={departments} />}
            </Card>
          </div>

          <div className="grid-3">
            <Card className="stagger" style={{ '--i': 6 }}>
              <SectionTitle icon={TrendingUp} title="Year Spectrum" sub="Students across academic years" />
              {loading ? <Skeleton height={240} /> : <YearRings data={years} height={210} />}
            </Card>
            <Card className="stagger" style={{ '--i': 7 }}>
              <SectionTitle icon={Sparkles} title="Fresh Arrivals" sub="Recently registered students" right={<Link className="link-more" to="/students">All <ArrowUpRight size={14} /></Link>} />
              <ul className="list">
                {loading ? [0, 1, 2, 3].map((i) => <li key={i}><Skeleton height={44} /></li>) : recent.map((s) => (
                  <li key={s.id}>
                    <Link to={`/students/${s.id}`} className="list-row">
                      <span className="avatar">{initials(s.full_name)}</span>
                      <span className="list-main"><strong>{s.full_name}</strong><small>{s.department}</small></span>
                      <small>{timeAgo(s.created_at)}</small>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="stagger" style={{ '--i': 8 }}>
              <SectionTitle icon={Radio} title="Campus Chronicle" sub="Latest changes to records" />
              <ul className="list timeline">
                {loading ? [0, 1, 2, 3].map((i) => <li key={i}><Skeleton height={44} /></li>) : activity.map((a) => (
                  <li key={a.id} className="list-row static">
                    <span className={`dot-icon ${a.type}`}>{a.type === 'registered' ? <UserPlus size={14} /> : <Pencil size={14} />}</span>
                    <span className="list-main"><strong>{a.student.full_name}</strong><small>{a.type === 'registered' ? 'Registered' : 'Record updated'}</small></span>
                    <small>{timeAgo(a.at)}</small>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}

      <div className="grid-2-1">
        <Card className="stagger" style={{ '--i': 9 }}>
          <SectionTitle icon={Activity} title="Vital Signs" sub="Live status from the backend" right={<ConnectionStatus />} />
          <div className="status-grid">
            <div className="status-item"><Server size={18} /><div><small>API server</small><strong>{status === 'offline' ? 'Offline' : status === 'checking' ? 'Checking…' : 'Running'}</strong></div></div>
            <div className="status-item"><Database size={18} /><div><small>MySQL</small><strong>{health?.database?.connected ? `Connected · ${health.database.latencyMs} ms` : status === 'checking' ? 'Checking…' : 'Disconnected'}</strong></div></div>
            <div className="status-item"><Activity size={18} /><div><small>Database</small><strong>{health?.database?.name || '–'}</strong></div></div>
          </div>
        </Card>
        <Card className="stagger" style={{ '--i': 10 }}>
          <SectionTitle icon={Compass} title="Quick Launch" sub="Jump straight in" />
          <div className="quick-grid">
            <Link className="quick" to="/register"><UserPlus size={18} /><span>Register</span></Link>
            <Link className="quick" to="/students"><Users size={18} /><span>Directory</span></Link>
            <Link className="quick" to="/analytics"><TrendingUp size={18} /><span>Insights</span></Link>
            <Link className="quick" to="/api-explorer"><Terminal size={18} /><span>API</span></Link>
          </div>
        </Card>
      </div>
    </>
  );
}
