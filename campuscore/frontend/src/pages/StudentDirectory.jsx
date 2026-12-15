import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye, Pencil, Search, Trash2, UserPlus, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { EmptyState, ErrorState, TableSkeleton } from '../components/States.jsx';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { ACADEMIC_YEARS, DEPARTMENTS, SORT_OPTIONS } from '../utils/constants.js';
import { formatDate, initials } from '../utils/helpers.js';

const LIMIT = 8;

export default function StudentDirectory() {
  const navigate = useNavigate();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [sort, setSort] = useState('created_at:desc');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], pagination: { total: 0, totalPages: 1 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debounced = useDebounce(search);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    const [sortBy, order] = sort.split(':');
    try {
      const res = await api.listStudents({ search: debounced || undefined, department: department || undefined, academic_year: year || undefined, sortBy, order, page, limit: LIMIT });
      setResult(res);
      if (page > res.pagination.totalPages) setPage(res.pagination.totalPages);
    } catch (e) { setError(e); } finally { setLoading(false); }
  }, [debounced, department, year, sort, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [debounced, department, year, sort]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.deleteStudent(toDelete.id);
      toast.success(`${toDelete.full_name} deleted.`);
      setToDelete(null);
      load();
    } catch (e) { toast.error(e.message); } finally { setDeleting(false); }
  };

  const { data, pagination } = result;
  const filtered = Boolean(debounced || department || year);
  const from = pagination.total ? (page - 1) * LIMIT + 1 : 0;
  const to = Math.min(page * LIMIT, pagination.total);

  return (
    <>
      <PageHeader eyebrow="Student Directory" title="The Scholar Roll" subtitle={`${pagination.total} student${pagination.total === 1 ? '' : 's'} found`}
        actions={<Link className="btn btn-primary" to="/register"><UserPlus size={16} /> Register student</Link>} />

      <Card className="filters">
        <div className="search-box">
          <Search size={16} />
          <input type="search" placeholder="Search name, roll no. or email" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search students" />
        </div>
        <select value={department} onChange={(e) => setDepartment(e.target.value)} aria-label="Filter by department">
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Filter by academic year">
          <option value="">All years</option>
          {ACADEMIC_YEARS.map((y) => <option key={y}>{y}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort students">
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Card>

      <Card className="table-card">
        {error ? <ErrorState error={error} onRetry={load} />
          : loading && !data.length ? <TableSkeleton />
          : !data.length ? (
            <EmptyState icon={Users} title={filtered ? 'No students match your filters' : 'No students registered yet'}
              text={filtered ? 'Try a different search term or clear the filters.' : 'Register a student to see them here.'}
              action={!filtered && <Link className="btn btn-primary" to="/register"><UserPlus size={16} /> Register student</Link>} />
          ) : (
            <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
              <table className="table">
                <thead><tr><th>Student</th><th>Roll number</th><th>Department</th><th>Year</th><th>Registered</th><th className="right">Actions</th></tr></thead>
                <tbody>
                  {data.map((s) => (
                    <tr key={s.id}>
                      <td data-first>
                        <div className="cell-person">
                          <span className="avatar">{initials(s.full_name)}</span>
                          <div><Link to={`/students/${s.id}`} className="link-strong">{s.full_name}</Link><small>{s.email}</small></div>
                        </div>
                      </td>
                      <td data-label="Roll no.">{s.roll_number}</td>
                      <td data-label="Department">{s.department}</td>
                      <td data-label="Year"><span className="chip">{s.academic_year}</span></td>
                      <td data-label="Registered">{formatDate(s.created_at)}</td>
                      <td className="right">
                        <div className="row-actions">
                          <button className="icon-btn" aria-label={`View ${s.full_name}`} onClick={() => navigate(`/students/${s.id}`)}><Eye size={16} /></button>
                          <button className="icon-btn" aria-label={`Edit ${s.full_name}`} onClick={() => navigate(`/students/${s.id}/edit`)}><Pencil size={16} /></button>
                          <button className="icon-btn danger" aria-label={`Delete ${s.full_name}`} onClick={() => setToDelete(s)}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {!error && pagination.total > 0 && (
          <div className="pager">
            <small>Showing {from} to {to} of {pagination.total}</small>
            <div className="pager-btns">
              <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft size={16} /> Previous</button>
              <span>Page {page} of {pagination.totalPages}</span>
              <button className="btn btn-secondary" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </Card>

      <ConfirmDialog open={Boolean(toDelete)} loading={deleting} title="Delete this student?"
        message={toDelete ? `${toDelete.full_name} (${toDelete.roll_number}) will be permanently removed from the database. This cannot be undone.` : ''}
        confirmLabel="Delete student" onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
