import { useState } from 'react';
import { Save, UserPlus } from 'lucide-react';
import Button from './Button.jsx';
import { ACADEMIC_YEARS, DEPARTMENTS } from '../utils/constants.js';
import { EMPTY_STUDENT, validateStudent } from '../utils/validation.js';

function Field({ label, name, error, required = true, children, hint }) {
  return (
    <div className={`field ${error ? 'field-error' : ''}`}>
      <label htmlFor={name}>{label}{required && <span className="req" aria-hidden="true"> *</span>}</label>
      {children}
      {error ? <div className="field-msg" id={`${name}-err`}>{error}</div> : hint ? <div className="field-hint">{hint}</div> : null}
    </div>
  );
}

export default function StudentForm({ initial, onSubmit, submitLabel = 'Register student', editing = false }) {
  const [values, setValues] = useState({ ...EMPTY_STUDENT, ...(initial || {}) });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const input = (name, props = {}) => (
    <input id={name} name={name} value={values[name] || ''} onChange={set} aria-invalid={!!errors[name]}
      aria-describedby={errors[name] ? `${name}-err` : undefined} {...props} />
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateStudent(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setSaving(true);
    try {
      await onSubmit(values);
      if (!editing) { setValues({ ...EMPTY_STUDENT }); setErrors({}); }
    } catch (err) {
      // Server-side field errors (duplicates, validation) appear under the matching inputs.
      if (err.fieldErrors) {
        setErrors(err.fieldErrors);
        document.getElementById(Object.keys(err.fieldErrors)[0])?.focus();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <Field label="Full name" name="full_name" error={errors.full_name}>{input('full_name', { placeholder: 'e.g. Aarav Sharma', autoComplete: 'off' })}</Field>
      <Field label="Roll number" name="roll_number" error={errors.roll_number} hint="Must be unique, e.g. CS2024001">{input('roll_number', { placeholder: 'CS2024001', autoComplete: 'off' })}</Field>
      <Field label="Email" name="email" error={errors.email} hint="Must be unique">{input('email', { type: 'email', placeholder: 'name@college.edu', autoComplete: 'off' })}</Field>
      <Field label="Phone" name="phone" error={errors.phone}>{input('phone', { type: 'tel', placeholder: '9876543210', autoComplete: 'off' })}</Field>
      <Field label="Department" name="department" error={errors.department}>
        <select id="department" name="department" value={values.department} onChange={set} aria-invalid={!!errors.department}>
          <option value="">Select department</option>
          {[...new Set([...(values.department ? [values.department] : []), ...DEPARTMENTS])].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </Field>
      <Field label="Course" name="course" error={errors.course}>{input('course', { placeholder: 'e.g. B.Tech Computer Science', autoComplete: 'off' })}</Field>
      <Field label="Academic year" name="academic_year" error={errors.academic_year}>
        <select id="academic_year" name="academic_year" value={values.academic_year} onChange={set} aria-invalid={!!errors.academic_year}>
          <option value="">Select academic year</option>
          {[...new Set([...(values.academic_year ? [values.academic_year] : []), ...ACADEMIC_YEARS])].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </Field>
      <div className="span-2">
        <Field label="Address" name="address" error={errors.address} required={false}>
          <textarea id="address" name="address" rows={3} value={values.address || ''} onChange={set} placeholder="Street, city, state" />
        </Field>
      </div>
      <div className="span-2 form-actions">
        <Button type="submit" icon={editing ? Save : UserPlus} loading={saving}>{submitLabel}</Button>
      </div>
    </form>
  );
}
