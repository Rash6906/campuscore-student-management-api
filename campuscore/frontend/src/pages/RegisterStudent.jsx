import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import StudentForm from '../components/StudentForm.jsx';
import { ErrorState, Skeleton } from '../components/States.jsx';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

// Serves both /register (create) and /students/:id/edit (update).
export default function RegisterStudent() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(editing);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!editing) return;
    setLoading(true); setError(null);
    try { setInitial((await api.getStudent(id)).data); } catch (e) { setError(e); } finally { setLoading(false); }
  }, [editing, id]);

  useEffect(() => { load(); }, [load]);

  const submit = async (values) => {
    try {
      if (editing) {
        await api.updateStudent(id, values);
        toast.success('Student updated.');
        navigate(`/students/${id}`);
      } else {
        const res = await api.createStudent(values);
        toast.success(`${res.data.full_name} registered successfully.`);
      }
    } catch (err) {
      toast.error(err.fieldErrors ? 'Please fix the highlighted fields.' : err.message);
      throw err;
    }
  };

  return (
    <>
      <PageHeader eyebrow={editing ? 'Edit Student' : 'Register Student'} title={editing ? "Refine a Scholar's Record" : 'Enrol a New Scholar'}
        subtitle={editing ? 'Update the details below and save.' : 'Add a new student record to the database. Fields marked * are required.'} />
      <Card className="form-card">
        {loading ? <div className="stack"><Skeleton height={44} /><Skeleton height={44} /><Skeleton height={44} /></div>
          : error ? <ErrorState error={error} onRetry={load} />
          : <StudentForm initial={initial} editing={editing} submitLabel={editing ? 'Save changes' : 'Register student'} onSubmit={submit} />}
      </Card>
    </>
  );
}
