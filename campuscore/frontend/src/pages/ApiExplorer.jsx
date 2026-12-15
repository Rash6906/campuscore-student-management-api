import { useState } from 'react';
import { Check, Copy, HeartPulse } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

const STUDENT = {
  id: 1, roll_number: 'CS2024001', full_name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '9876543210',
  department: 'Computer Science', course: 'B.Tech Computer Science', academic_year: 'First Year',
  address: '12 Lake View Road, Chennai', created_at: '2026-01-10T09:30:00.000Z', updated_at: '2026-01-10T09:30:00.000Z',
};
const BODY = {
  roll_number: 'CS2024001', full_name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '9876543210',
  department: 'Computer Science', course: 'B.Tech Computer Science', academic_year: 'First Year', address: '12 Lake View Road, Chennai',
};

const ENDPOINTS = [
  { method: 'GET', path: '/health', title: 'Health check', desc: 'Confirms the API is running and runs a real query against MySQL.',
    codes: ['200 OK', '503 MySQL unreachable'], request: null,
    response: { success: true, status: 'ok', server: { status: 'running', port: 5000 }, database: { connected: true, host: 'localhost', name: 'campuscore_db', version: '8.0.x', latencyMs: 3 } } },
  { method: 'POST', path: '/students', title: 'Register a student', desc: 'Validates the body, rejects duplicate email or roll number, then inserts into MySQL.',
    codes: ['201 Created', '400 Validation error', '409 Duplicate email/roll number'], request: BODY,
    response: { success: true, message: 'Student registered successfully.', data: STUDENT } },
  { method: 'GET', path: '/students', title: 'List students', desc: 'Query params: search, department, academic_year, sortBy, order (asc|desc), page, limit.',
    codes: ['200 OK'], request: 'GET /students?search=aarav&department=Computer%20Science&page=1&limit=8&sortBy=full_name&order=asc',
    response: { success: true, data: [STUDENT], pagination: { page: 1, limit: 8, total: 1, totalPages: 1 } } },
  { method: 'GET', path: '/students/:id', title: 'Get one student', desc: 'Returns a single student by numeric id.',
    codes: ['200 OK', '400 Invalid id', '404 Not found'], request: null, response: { success: true, data: STUDENT } },
  { method: 'PUT', path: '/students/:id', title: 'Update a student', desc: 'Replaces the editable fields. Email and roll number must stay unique.',
    codes: ['200 OK', '400 Validation error', '404 Not found', '409 Duplicate'], request: { ...BODY, academic_year: 'Second Year' },
    response: { success: true, message: 'Student updated successfully.', data: { ...STUDENT, academic_year: 'Second Year' } } },
  { method: 'DELETE', path: '/students/:id', title: 'Delete a student', desc: 'Permanently removes the student.',
    codes: ['200 OK', '404 Not found'], request: null, response: { success: true, message: 'Student deleted successfully.' } },
];

const pretty = (v) => (typeof v === 'string' ? v : JSON.stringify(v, null, 2));

function EndpointCard({ ep }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const full = `${api.baseUrl}${ep.path}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true); setTimeout(() => setCopied(false), 1500);
    } catch (e) { toast.error('Could not copy. Select the URL and copy it manually.'); }
  };

  return (
    <Card className="endpoint">
      <div className="endpoint-head">
        <span className={`method m-${ep.method}`}>{ep.method}</span>
        <code className="endpoint-path">/api{ep.path}</code>
        <button className="btn btn-secondary btn-sm" onClick={copy} aria-label={`Copy endpoint ${ep.method} ${ep.path}`}>
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy endpoint'}
        </button>
      </div>
      <h3>{ep.title}</h3>
      <p>{ep.desc}</p>
      <div className="codes">{ep.codes.map((c) => <span key={c} className={`code-chip c-${c[0]}`}>{c}</span>)}</div>
      <div className="code-cols">
        {ep.request && <div><small>Request example</small><pre>{pretty(ep.request)}</pre></div>}
        <div><small>Response example</small><pre>{pretty(ep.response)}</pre></div>
      </div>
    </Card>
  );
}

export default function ApiExplorer() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const check = async () => {
    setLoading(true);
    const started = performance.now();
    try {
      const data = await api.health();
      setResult({ ok: Boolean(data?.database?.connected), ms: Math.round(performance.now() - started), body: data });
    } catch (e) {
      setResult({ ok: false, ms: Math.round(performance.now() - started), body: { success: false, kind: e.kind, message: e.message } });
    } finally { setLoading(false); }
  };

  return (
    <>
      <PageHeader eyebrow="Developer Console" title="Endpoint Observatory" subtitle={`API base URL: ${api.baseUrl}`} />
      <Card spotlight className="health-test">
        <div>
          <h3 className="card-title display-sm">Pulse Check</h3>
          <p className="card-sub">Sends a real GET request to {api.baseUrl}/health.</p>
        </div>
        <Button icon={HeartPulse} loading={loading} onClick={check}>Run health check</Button>
        {result && (
          <div className="health-result">
            <span className={`code-chip ${result.ok ? 'c-2' : 'c-5'}`}>{result.ok ? 'Healthy' : 'Problem'} &middot; {result.ms} ms</span>
            <pre>{JSON.stringify(result.body, null, 2)}</pre>
          </div>
        )}
      </Card>
      {ENDPOINTS.map((ep) => <EndpointCard key={`${ep.method}${ep.path}`} ep={ep} />)}
    </>
  );
}
