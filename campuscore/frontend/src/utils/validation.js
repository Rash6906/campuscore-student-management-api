// Mirrors backend/utils/validators.js so users get instant feedback.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]*$/;

export const EMPTY_STUDENT = {
  full_name: '', roll_number: '', email: '', phone: '',
  department: '', course: '', academic_year: '', address: '',
};

export function validateStudent(v) {
  const e = {};
  const t = (k) => (v[k] || '').trim();

  if (!t('full_name')) e.full_name = 'Full name is required.';
  else if (t('full_name').length < 2) e.full_name = 'Full name must be at least 2 characters.';

  if (!t('roll_number')) e.roll_number = 'Roll number is required.';
  else if (t('roll_number').length > 30) e.roll_number = 'Roll number must be 30 characters or fewer.';
  else if (!/^[A-Za-z0-9][A-Za-z0-9/_-]*$/.test(t('roll_number')))
    e.roll_number = 'Use letters, numbers, dashes, slashes or underscores only (no spaces).';

  if (!t('email')) e.email = 'Email is required.';
  else if (!EMAIL_RE.test(t('email'))) e.email = 'Enter a valid email address, e.g. name@college.edu.';

  const digits = t('phone').replace(/\D/g, '');
  if (!t('phone')) e.phone = 'Phone number is required.';
  else if (!PHONE_RE.test(t('phone')) || digits.length < 7 || digits.length > 15)
    e.phone = 'Enter a valid phone number with 7 to 15 digits.';

  if (!t('department')) e.department = 'Choose a department.';
  if (!t('course')) e.course = 'Course is required.';
  if (!t('academic_year')) e.academic_year = 'Choose an academic year.';
  if (t('address').length > 1000) e.address = 'Address must be 1000 characters or fewer.';
  return e;
}
