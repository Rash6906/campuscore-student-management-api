export default function ChartTooltip({ active, payload, label, unit = 'students' }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="chart-tip">
      <div className="chart-tip-label">{label || p.payload?.name || p.name}</div>
      <div className="chart-tip-val"><b>{p.value}</b> {unit}</div>
    </div>
  );
}
