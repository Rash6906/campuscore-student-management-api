import { useEffect, useState } from 'react';
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  RadarChart, Radar, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useTheme } from '../context/ThemeContext.jsx';
import ChartTooltip from './ChartTooltip.jsx';
import { foldTop } from '../utils/helpers.js';

/* ---------- Glowing area chart: registrations over time ---------- */
export function TrendChart({ data, height = 280, fill = false }) {
  const { chart, theme } = useTheme();
  const peak = Math.max(...data.map((d) => d.count), 1);
  const body = (
    <ResponsiveContainer width="100%" height={fill ? '100%' : height}>
      <AreaChart data={data} margin={{ top: 14, right: 14, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={`trendFill-${theme}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chart.line} stopOpacity={0.45} />
            <stop offset="65%" stopColor={chart.line} stopOpacity={0.1} />
            <stop offset="100%" stopColor={chart.line} stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`trendStroke-${theme}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={chart.lineSoft} />
            <stop offset="100%" stopColor={chart.series[2]} />
          </linearGradient>
          <filter id="trendGlow" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <CartesianGrid stroke={chart.grid} strokeDasharray="3 6" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
        <YAxis allowDecimals={false} domain={[0, Math.max(peak, 3)]} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<ChartTooltip unit="registrations" />} cursor={{ stroke: chart.line, strokeOpacity: 0.35, strokeDasharray: '4 4' }} />
        <Area type="monotone" dataKey="count" stroke={`url(#trendStroke-${theme})`} strokeWidth={3} fill={`url(#trendFill-${theme})`}
          filter="url(#trendGlow)" animationDuration={1400} animationEasing="ease-out"
          dot={{ r: 3.5, fill: chart.surface, stroke: chart.line, strokeWidth: 2 }}
          activeDot={{ r: 7, fill: chart.line, stroke: chart.surface, strokeWidth: 3 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
  return fill ? <div className="chart-fill"><div>{body}</div></div> : body;
}

/* ---------- Donut with centre total and a rich legend ---------- */
export function DonutPanel({ data, centerLabel = 'students', height = 230 }) {
  const { chart } = useTheme();
  const [hover, setHover] = useState(null);
  const slices = foldTop(data, 5);
  const total = slices.reduce((n, s) => n + s.value, 0) || 1;
  const colour = (s, i) => (s.name === 'Others' && s.folded ? chart.other : chart.series[i % chart.series.length]);
  const active = hover !== null ? slices[hover] : null;

  return (
    <div className="donut-panel">
      <div className="donut-chart" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              <filter id="donutShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="5" floodOpacity="0.18" />
              </filter>
            </defs>
            <Pie data={slices} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="94%" cornerRadius={8} paddingAngle={4}
              stroke="none" startAngle={90} endAngle={-270} animationDuration={1200} filter="url(#donutShadow)"
              onMouseEnter={(_, i) => setHover(i)} onMouseLeave={() => setHover(null)}>
              {slices.map((s, i) => (
                <Cell key={s.name} fill={colour(s, i)} opacity={hover === null || hover === i ? 1 : 0.35} style={{ transition: 'opacity .2s', cursor: 'pointer' }} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center" aria-hidden="true">
          <strong>{active ? active.value : total}</strong>
          <span>{active ? active.name : centerLabel}</span>
        </div>
      </div>
      <ul className="legend-list">
        {slices.map((s, i) => {
          const pct = Math.round((s.value / total) * 100);
          return (
            <li key={s.name} className={hover === i ? 'is-hover' : ''} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <span className="legend-dot" style={{ background: colour(s, i) }} />
              <span className="legend-name" title={s.name}>{s.name}{s.folded ? ` (${s.folded})` : ''}</span>
              <span className="legend-val">{s.value}<em>{pct}%</em></span>
              <span className="legend-bar"><i style={{ width: `${pct}%`, background: colour(s, i) }} /></span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- Ranked bars (HTML, animated) for departments ---------- */
export function RankBars({ data, max = 8 }) {
  const { chart } = useTheme();
  const rows = data.slice(0, max);
  const top = Math.max(...rows.map((r) => r.value), 1);
  const [on, setOn] = useState(false);
  useEffect(() => { const t = requestAnimationFrame(() => setOn(true)); return () => cancelAnimationFrame(t); }, []);
  return (
    <ol className="rank-bars">
      {rows.map((r, i) => (
        <li key={r.name} style={{ '--i': i }}>
          <span className="rank-no">{String(i + 1).padStart(2, '0')}</span>
          <div className="rank-body">
            <div className="rank-top"><span title={r.name}>{r.name}</span><b>{r.value}</b></div>
            <div className="rank-track">
              <i style={{ width: on ? `${(r.value / top) * 100}%` : '0%', background: `linear-gradient(90deg, ${chart.lineSoft}, ${chart.series[2]})` }} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Concentric radial rings: academic years (sequential, one hue) ---------- */
export function YearRings({ data, height = 250 }) {
  const { chart } = useTheme();
  const total = data.reduce((n, d) => n + d.value, 0) || 1;
  const rows = data.map((d, i) => ({ ...d, fill: chart.ramp[Math.min(i + 1, chart.ramp.length - 1)], pct: Math.round((d.value / total) * 100) }));
  return (
    <div className="rings">
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart data={rows} innerRadius="28%" outerRadius="100%" startAngle={90} endAngle={-270} barSize={14}>
            <PolarAngleAxis type="number" domain={[0, Math.max(...rows.map((r) => r.value), 1) * 1.15]} tick={false} />
            <RadialBar dataKey="value" background={{ fill: chart.grid }} cornerRadius={8} animationDuration={1300} />
            <Tooltip content={<ChartTooltip />} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <ul className="legend-list compact">
        {rows.map((r) => (
          <li key={r.name}>
            <span className="legend-dot" style={{ background: r.fill }} />
            <span className="legend-name">{r.name}</span>
            <span className="legend-val">{r.value}<em>{r.pct}%</em></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Radar: department comparison ---------- */
export function DepartmentRadar({ data, height = 320 }) {
  const { chart, theme } = useTheme();
  const rows = data.slice(0, 7).map((d) => ({ ...d, short: d.name.length > 16 ? `${d.name.slice(0, 15)}…` : d.name }));
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (rows.length < 3) return <p className="card-sub">Add students in at least three departments to see the comparison radar.</p>;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={rows} outerRadius="72%">
        <defs>
          <radialGradient id={`radarFill-${theme}`}>
            <stop offset="0%" stopColor={chart.line} stopOpacity={0.15} />
            <stop offset="100%" stopColor={chart.series[2]} stopOpacity={0.55} />
          </radialGradient>
        </defs>
        <PolarGrid stroke={chart.grid} />
        <PolarAngleAxis dataKey="short" tick={{ fill: chart.tick, fontSize: 11 }} />
        <PolarRadiusAxis angle={90} domain={[0, max]} tick={false} axisLine={false} />
        <Tooltip content={<ChartTooltip />} />
        <Radar dataKey="value" stroke={chart.line} strokeWidth={2.5} fill={`url(#radarFill-${theme})`} animationDuration={1300}
          dot={{ r: 4, fill: chart.surface, stroke: chart.line, strokeWidth: 2 }} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

/* ---------- Month heat strip: registrations intensity ---------- */
export function HeatStrip({ data }) {
  const { chart, theme } = useTheme();
  const max = Math.max(...data.map((d) => d.count), 1);
  const textFor = (level) => (theme === 'light' ? (level >= 3 ? '#FFFFFF' : '#17243A') : (level >= 3 ? '#0B1424' : '#F3F7FC'));
  return (
    <div className="heat-strip" role="list">
      {data.map((d, i) => {
        const level = d.count === 0 ? 0 : Math.min(4, Math.ceil((d.count / max) * 4));
        return (
          <div key={d.key} role="listitem" className="heat-cell" style={{ '--i': i }} title={`${d.month}: ${d.count} registration${d.count === 1 ? '' : 's'}`}>
            <span className="heat-box" style={{ background: level === 0 ? chart.grid : chart.ramp[level], color: textFor(level) }}>{d.count || ''}</span>
            <small>{d.month.split(' ')[0]}</small>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Sparkline for stat cards ---------- */
export function Sparkline({ values, width = 200, height = 40 }) {
  const { chart } = useTheme();
  if (!values || values.length < 2) return null;
  const max = Math.max(...values, 1);
  const step = width / (values.length - 1);
  const pts = values.map((v, i) => [i * step, height - 3 - (v / max) * (height - 12)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  const gid = `sp-${values.join('')}`.slice(0, 30);
  return (
    <svg className="spark" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={chart.line} stopOpacity="0.35" /><stop offset="1" stopColor={chart.line} stopOpacity="0" /></linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={chart.line} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="spark-line" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
