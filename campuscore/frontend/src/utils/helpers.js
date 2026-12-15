const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// MySQL TIMESTAMP values arrive as ISO strings from mysql2 (UTC); new Date() converts to local time.
export const toDate = (v) => (v ? new Date(v) : null);

export function formatDate(v) {
  const d = toDate(v);
  if (!d || Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(v) {
  const d = toDate(v);
  if (!d || Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function timeAgo(v) {
  const d = toDate(v);
  if (!d) return '';
  const s = Math.max(Math.round((Date.now() - d.getTime()) / 1000), 0);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  return formatDate(v);
}

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';

// [{ name, value }] sorted by value desc
export function countBy(students, key) {
  const map = new Map();
  students.forEach((s) => map.set(s[key], (map.get(s[key]) || 0) + 1));
  return [...map.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

// Registrations per month for the last `months` months (including empty months).
export function monthlyTrend(students, months = 6) {
  const now = new Date();
  const buckets = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, month: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, count: 0 });
  }
  students.forEach((s) => {
    const d = toDate(s.created_at);
    if (!d) return;
    const b = buckets.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (b) b.count += 1;
  });
  return buckets;
}

export const newInLastDays = (students, days = 30) =>
  students.filter((s) => Date.now() - toDate(s.created_at).getTime() <= days * 86400000).length;

// Recent activity derived from real timestamps: registrations and later edits.
export function buildActivity(students, limit = 6) {
  const events = [];
  students.forEach((s) => {
    const created = toDate(s.created_at);
    const updated = toDate(s.updated_at);
    events.push({ id: `c${s.id}`, type: 'registered', student: s, at: created });
    if (updated && created && updated.getTime() - created.getTime() > 2000) {
      events.push({ id: `u${s.id}`, type: 'updated', student: s, at: updated });
    }
  });
  return events.sort((a, b) => b.at - a.at).slice(0, limit);
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// Keep the first `max` groups (already sorted desc) and fold the rest into "Others".
export function foldTop(list, max = 5) {
  if (list.length <= max) return list;
  const head = list.slice(0, max);
  const rest = list.slice(max).reduce((n, x) => n + x.value, 0);
  return [...head, { name: 'Others', value: rest, folded: list.length - max }];
}

// Registration counts for the last N months as a plain number array (for sparklines).
export const sparkValues = (students, months = 8) => monthlyTrend(students, months).map((m) => m.count);
