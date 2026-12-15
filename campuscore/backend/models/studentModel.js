const pool = require('../config/db');

const COLUMNS =
  'id, roll_number, full_name, email, phone, department, course, academic_year, address, created_at, updated_at';

// Only these columns may be used in ORDER BY (prevents SQL injection through sort params).
const SORTABLE = ['full_name', 'roll_number', 'email', 'department', 'academic_year', 'created_at', 'updated_at'];

const escapeLike = (s) => s.replace(/[\\%_]/g, (m) => `\\${m}`);

async function findAll({ search, department, academicYear, sortBy, order, page, limit }) {
  const where = [];
  const params = [];

  if (search) {
    const like = `%${escapeLike(search)}%`;
    where.push('(full_name LIKE ? OR roll_number LIKE ? OR email LIKE ?)');
    params.push(like, like, like);
  }
  if (department) {
    where.push('department = ?');
    params.push(department);
  }
  if (academicYear) {
    where.push('academic_year = ?');
    params.push(academicYear);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const column = SORTABLE.includes(sortBy) ? sortBy : 'created_at';
  const direction = String(order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const offset = (page - 1) * limit;

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM students ${whereSql}`, params);
  const [rows] = await pool.query(
    `SELECT ${COLUMNS} FROM students ${whereSql} ORDER BY ${column} ${direction}, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { rows, total };
}

async function findById(id) {
  const [rows] = await pool.query(`SELECT ${COLUMNS} FROM students WHERE id = ?`, [id]);
  return rows[0] || null;
}

async function findByEmail(email, excludeId = 0) {
  const [rows] = await pool.query('SELECT id FROM students WHERE email = ? AND id <> ? LIMIT 1', [email, excludeId]);
  return rows[0] || null;
}

async function findByRollNumber(rollNumber, excludeId = 0) {
  const [rows] = await pool.query('SELECT id FROM students WHERE roll_number = ? AND id <> ? LIMIT 1', [
    rollNumber,
    excludeId,
  ]);
  return rows[0] || null;
}

async function create(v) {
  const [result] = await pool.query(
    `INSERT INTO students (roll_number, full_name, email, phone, department, course, academic_year, address)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [v.roll_number, v.full_name, v.email, v.phone, v.department, v.course, v.academic_year, v.address || null]
  );
  return findById(result.insertId);
}

async function update(id, v) {
  await pool.query(
    `UPDATE students
        SET roll_number = ?, full_name = ?, email = ?, phone = ?, department = ?,
            course = ?, academic_year = ?, address = ?
      WHERE id = ?`,
    [v.roll_number, v.full_name, v.email, v.phone, v.department, v.course, v.academic_year, v.address || null, id]
  );
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM students WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findById, findByEmail, findByRollNumber, create, update, remove };
