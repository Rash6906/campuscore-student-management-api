require('dotenv').config();
const mysql = require('mysql2/promise');

const dbInfo = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  name: process.env.DB_NAME || 'campuscore_db',
};

// Connection pool: reuses connections instead of opening a new one per request.
const pool = mysql.createPool({
  host: dbInfo.host,
  port: dbInfo.port,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: dbInfo.name,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 8000,
});

module.exports = pool;
module.exports.dbInfo = dbInfo;
