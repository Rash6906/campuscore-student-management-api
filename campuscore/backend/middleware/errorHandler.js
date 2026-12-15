const DB_DOWN_CODES = [
  'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST',
  'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE', 'ECONNRESET',
];

const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Request body is not valid JSON.' });
  }
  if (err.status) {
    return res.status(err.status).json({ success: false, message: err.message, ...(err.errors && { errors: err.errors }) });
  }
  if (err.code === 'ER_DUP_ENTRY') {
    const errors = {};
    if (/email/i.test(err.sqlMessage)) errors.email = 'This email is already registered.';
    if (/roll_number/i.test(err.sqlMessage)) errors.roll_number = 'This roll number is already registered.';
    return res.status(409).json({ success: false, message: 'A student with these details already exists.', errors });
  }
  if (DB_DOWN_CODES.includes(err.code)) {
    console.error('[database]', err.code, err.message);
    const hint =
      err.code === 'ER_ACCESS_DENIED_ERROR' ? 'Check DB_USER and DB_PASSWORD in backend/.env.'
      : err.code === 'ER_BAD_DB_ERROR' || err.code === 'ER_NO_SUCH_TABLE' ? 'Run database/schema.sql in MySQL Workbench.'
      : 'Make sure the MySQL server is running.';
    return res.status(503).json({ success: false, message: `Database unavailable (${err.code}). ${hint}` });
  }
  console.error('[server]', err);
  res.status(500).json({ success: false, message: 'Unexpected server error. Check the backend terminal for details.' });
};

module.exports = { notFound, errorHandler };
