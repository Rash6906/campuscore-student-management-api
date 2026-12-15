const Student = require('../models/studentModel');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { validateStudent } = require('../utils/validators');

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Student id must be a positive whole number.');
  return id;
}

async function checkDuplicates(values, excludeId = 0) {
  const errors = {};
  if (await Student.findByEmail(values.email, excludeId)) errors.email = 'This email is already registered.';
  if (await Student.findByRollNumber(values.roll_number, excludeId))
    errors.roll_number = 'This roll number is already registered.';
  return errors;
}

exports.createStudent = asyncHandler(async (req, res) => {
  const { errors, values } = validateStudent(req.body);
  if (Object.keys(errors).length) throw new HttpError(400, 'Please correct the highlighted fields.', errors);

  const duplicates = await checkDuplicates(values);
  if (Object.keys(duplicates).length) throw new HttpError(409, 'A student with these details already exists.', duplicates);

  const student = await Student.create(values);
  res.status(201).json({ success: true, message: 'Student registered successfully.', data: student });
});

exports.getStudents = asyncHandler(async (req, res) => {
  const q = req.query;
  const page = Math.max(parseInt(q.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(q.limit, 10) || 10, 1), 1000);

  const { rows, total } = await Student.findAll({
    search: typeof q.search === 'string' ? q.search.trim() : '',
    department: typeof q.department === 'string' ? q.department.trim() : '',
    academicYear: typeof q.academic_year === 'string' ? q.academic_year.trim() : '',
    sortBy: q.sortBy,
    order: q.order,
    page,
    limit,
  });

  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
  });
});

exports.getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(parseId(req.params.id));
  if (!student) throw new HttpError(404, 'Student not found.');
  res.status(200).json({ success: true, data: student });
});

exports.updateStudent = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const existing = await Student.findById(id);
  if (!existing) throw new HttpError(404, 'Student not found.');

  const { errors, values } = validateStudent(req.body);
  if (Object.keys(errors).length) throw new HttpError(400, 'Please correct the highlighted fields.', errors);

  const duplicates = await checkDuplicates(values, id);
  if (Object.keys(duplicates).length) throw new HttpError(409, 'A student with these details already exists.', duplicates);

  const student = await Student.update(id, values);
  res.status(200).json({ success: true, message: 'Student updated successfully.', data: student });
});

exports.deleteStudent = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const deleted = await Student.remove(id);
  if (!deleted) throw new HttpError(404, 'Student not found.');
  res.status(200).json({ success: true, message: 'Student deleted successfully.' });
});
