const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]*$/;

const clean = (v) => (typeof v === 'string' ? v.trim() : v === undefined || v === null ? '' : String(v).trim());

/**
 * Validates and normalises a student payload.
 * Returns { errors, values }. `errors` is an object keyed by field name.
 */
function validateStudent(body = {}) {
  const values = {
    roll_number: clean(body.roll_number).toUpperCase(),
    full_name: clean(body.full_name),
    email: clean(body.email).toLowerCase(),
    phone: clean(body.phone),
    department: clean(body.department),
    course: clean(body.course),
    academic_year: clean(body.academic_year),
    address: clean(body.address),
  };
  const errors = {};

  if (!values.full_name) errors.full_name = 'Full name is required.';
  else if (values.full_name.length < 2) errors.full_name = 'Full name must be at least 2 characters.';
  else if (values.full_name.length > 120) errors.full_name = 'Full name must be 120 characters or fewer.';

  if (!values.roll_number) errors.roll_number = 'Roll number is required.';
  else if (values.roll_number.length > 30) errors.roll_number = 'Roll number must be 30 characters or fewer.';
  else if (!/^[A-Z0-9][A-Z0-9/_-]*$/.test(values.roll_number))
    errors.roll_number = 'Use letters, numbers, dashes, slashes or underscores only (no spaces).';

  if (!values.email) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(values.email)) errors.email = 'Enter a valid email address, e.g. name@college.edu.';
  else if (values.email.length > 150) errors.email = 'Email must be 150 characters or fewer.';

  const digits = values.phone.replace(/\D/g, '');
  if (!values.phone) errors.phone = 'Phone number is required.';
  else if (!PHONE_RE.test(values.phone) || digits.length < 7 || digits.length > 15)
    errors.phone = 'Enter a valid phone number with 7 to 15 digits.';

  if (!values.department) errors.department = 'Department is required.';
  else if (values.department.length > 120) errors.department = 'Department must be 120 characters or fewer.';

  if (!values.course) errors.course = 'Course is required.';
  else if (values.course.length > 120) errors.course = 'Course must be 120 characters or fewer.';

  if (!values.academic_year) errors.academic_year = 'Academic year is required.';
  else if (values.academic_year.length > 30) errors.academic_year = 'Academic year must be 30 characters or fewer.';

  if (values.address.length > 1000) errors.address = 'Address must be 1000 characters or fewer.';

  return { errors, values };
}

module.exports = { validateStudent };
