const pool = require('../config/db');
const { dbInfo } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// Reports server status and performs a REAL query against MySQL.
// Never returns the database user or password.
exports.getHealth = asyncHandler(async (req, res) => {
  const server = {
    status: 'running',
    port: Number(process.env.PORT) || 5000,
    uptimeSeconds: Math.round(process.uptime()),
    nodeVersion: process.version,
  };
  const started = Date.now();
  try {
    const [rows] = await pool.query('SELECT VERSION() AS version, DATABASE() AS db');
    res.status(200).json({
      success: true,
      status: 'ok',
      server,
      database: {
        connected: true,
        host: dbInfo.host,
        port: dbInfo.port,
        name: rows[0].db || dbInfo.name,
        version: rows[0].version,
        latencyMs: Date.now() - started,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      message: 'The API is running but MySQL is not reachable.',
      server,
      database: {
        connected: false,
        host: dbInfo.host,
        port: dbInfo.port,
        name: dbInfo.name,
        error: err.code || 'DB_ERROR',
      },
      timestamp: new Date().toISOString(),
    });
  }
});
