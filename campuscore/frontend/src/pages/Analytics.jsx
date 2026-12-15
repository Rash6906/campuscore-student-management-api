import { Link } from 'react-router-dom';
import { BarChart3, Building2, CalendarRange, GraduationCap, Grid3x3, Hexagon, RefreshCw, Trophy, UserPlus, Waves, Layers } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import SectionTitle from '../components/SectionTitle.jsx';
import Button from '../components/Button.jsx';
import StatCard from '../components/StatCard.jsx';
import { DepartmentRadar, DonutPanel, HeatStrip, RankBars, TrendChart, YearRings } from '../components/Charts.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/States.jsx';
import useAllStudents from '../hooks/useAllStudents.js';
import { countBy, monthlyTrend, sparkValues } from '../utils/helpers.js';

export default function Analytics() {
  const { students, total, loading, error, reload } = useAllStudents();
  const refresh = <Button variant="secondary" icon={RefreshCw} onClick={reload} loading={loading}>Refresh</Button>;
  const head = { eyebrow: 'Analytics', title: 'Insight Atlas' };

  if (error) return (<><PageHeader {...head} /><ErrorState error={error} onRetry={reload} /></>);
  if (!loading && total === 0) return (
    <>
      <PageHeader {...head} subtitle="Every chart here is drawn from the records in MySQL." actions={refresh} />
      <Card><EmptyState icon={BarChart3} title="Nothing to chart yet" text="Register students and your atlas will fill itself in."
        action={<Link className="btn btn-primary" to="/register"><UserPlus size={16} /> Register student</Link>} /></Card>
    </>
  );

  const departments = countBy(students, 'department');
  const years = countBy(students, 'academic_year').sort((a, b) => a.name.localeCompare(b.name));
  const trend = monthlyTrend(students, 12);
  const busiest = [...trend].sort((a, b) => b.count - a.count)[0];
  const topYear = [...years].sort((a, b) => b.value - a.value)[0];
  const avg = trend.reduce((n, m) => n + m.count, 0) / trend.length;

  return (
    <>
      <PageHeader {...head} subtitle="Charts are rebuilt from MySQL every time you open or refresh this page." actions={refresh} />
      <div className="grid-4">
        <StatCard index={0} tone="blue" icon={GraduationCap} label="Total Students" value={total} hint={`≈ ${avg.toFixed(1)} per month`} spark={sparkValues(students, 8)} />
        <StatCard index={1} tone="violet" icon={Building2} label="Departments" value={departments.length} hint={departments[0] ? `Largest: ${departments[0].name}` : ''} />
        <StatCard index={2} tone="teal" icon={CalendarRange} label="Academic Years" value={years.length} hint={topYear ? `Busiest: ${topYear.name}` : ''} />
        <StatCard index={3} tone="amber" icon={Trophy} label="Peak Month" value={busiest?.count || 0} hint={busiest?.count ? busiest.month : 'No registrations'} />
      </div>

      <Card spotlight className="stagger" style={{ '--i': 4 }}>
        <SectionTitle icon={Waves} title="Enrolment Tide" sub="New students per month · last 12 months" />
        {loading ? <Skeleton height={300} /> : <TrendChart data={trend} height={300} />}
        {!loading && <HeatStrip data={trend} />}
      </Card>

      <div className="grid-2">
        <Card className="stagger" style={{ '--i': 5 }}>
          <SectionTitle icon={Layers} title="Department Leaderboard" sub="Ranked by number of students" />
          {loading ? <Skeleton height={300} /> : <RankBars data={departments} />}
        </Card>
        <Card className="stagger" style={{ '--i': 6 }}>
          <SectionTitle icon={Hexagon} title="Department Radar" sub="Shape of your campus at a glance" />
          {loading ? <Skeleton height={300} /> : <DepartmentRadar data={departments} />}
        </Card>
      </div>

      <div className="grid-2">
        <Card className="stagger" style={{ '--i': 7 }}>
          <SectionTitle icon={Grid3x3} title="Department Constellation" sub="Share of students by department" />
          {loading ? <Skeleton height={300} /> : <DonutPanel data={departments} />}
        </Card>
        <Card className="stagger" style={{ '--i': 8 }}>
          <SectionTitle icon={CalendarRange} title="Year Spectrum" sub="Students across academic years" />
          {loading ? <Skeleton height={300} /> : <YearRings data={years} height={250} />}
        </Card>
      </div>
    </>
  );
}
