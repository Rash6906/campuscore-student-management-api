require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const healthRoutes = require('./routes/healthRoutes');
const studentRoutes = require('./routes/studentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/students', studentRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, async () => {
  console.log(`CAMPUSCORE API running at http://localhost:${PORT}/api`);
  try {
    await pool.query('SELECT 1');
    console.log('MySQL connection: OK');
  } catch (err) {
    console.error(`MySQL connection FAILED (${err.code || err.message}).`);
    console.error('Check backend/.env (DB_USER, DB_PASSWORD, DB_NAME) and that MySQL is running.');
  }
});
