import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Building2, Calendar, Clock, Hash, Mail, MapPin, Pencil, Phone, Trash2, UserX } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/States.jsx';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDateTime, initials } from '../utils/helpers.js';

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="detail">
      <Icon size={18} />
      <div><small>{label}</small><strong>{value || '-'}</strong></div>
    </div>
  );
}

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setStudent((await api.getStudent(id)).data); } catch (e) { setError(e); } finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const remove = async () => {
    setDeleting(true);
    try {
      await api.deleteStudent(id);
      toast.success(`${student.full_name} deleted.`);
      navigate('/students');
    } catch (e) { toast.error(e.message); setDeleting(false); }
  };

  const back = <Link className="btn btn-ghost" to="/students"><ArrowLeft size={16} /> Back to directory</Link>;

  if (loading) return (<><PageHeader eyebrow="Student Profile" title="Scholar Dossier" actions={back} /><Card><div className="stack"><Skeleton height={64} /><Skeleton height={180} /></div></Card></>);
  if (error?.kind === 'notfound') return (<><PageHeader eyebrow="Student Profile" title="Scholar Dossier" actions={back} /><Card><EmptyState icon={UserX} title="Student not found" text="This record may have been deleted." /></Card></>);
  if (error) return (<><PageHeader eyebrow="Student Profile" title="Scholar Dossier" actions={back} /><ErrorState error={error} onRetry={load} /></>);

  return (
    <>
      <PageHeader eyebrow="Student Profile" title="Scholar Dossier" actions={back} />
      <Card spotlight className="profile-head">
        <span className="avatar avatar-lg">{initials(student.full_name)}</span>
        <div className="profile-id">
          <h2>{student.full_name}</h2>
          <p>{student.roll_number} &middot; {student.department}</p>
          <span className="chip">{student.academic_year}</span>
        </div>
        <div className="page-actions">
          <Link className="btn btn-secondary" to={`/students/${student.id}/edit`}><Pencil size={16} /> Edit</Link>
          <Button variant="danger" icon={Trash2} onClick={() => setConfirm(true)}>Delete</Button>
        </div>
      </Card>

      <Card>
        <h3 className="card-title display-sm">The Full Picture</h3>
        <div className="detail-grid">
          <Detail icon={Mail} label="Email" value={student.email} />
          <Detail icon={Phone} label="Phone" value={student.phone} />
          <Detail icon={Hash} label="Roll number" value={student.roll_number} />
          <Detail icon={Building2} label="Department" value={student.department} />
          <Detail icon={BookOpen} label="Course" value={student.course} />
          <Detail icon={Calendar} label="Academic year" value={student.academic_year} />
          <Detail icon={Clock} label="Registered on" value={formatDateTime(student.created_at)} />
          <Detail icon={Clock} label="Last updated" value={formatDateTime(student.updated_at)} />
          <div className="span-all"><Detail icon={MapPin} label="Address" value={student.address} /></div>
        </div>
      </Card>

      <ConfirmDialog open={confirm} loading={deleting} title="Delete this student?"
        message={`${student.full_name} (${student.roll_number}) will be permanently removed from the database. This cannot be undone.`}
        confirmLabel="Delete student" onConfirm={remove} onCancel={() => setConfirm(false)} />
    </>
  );
}
