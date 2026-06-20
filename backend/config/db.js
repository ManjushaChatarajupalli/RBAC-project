// ============================================================
// config/db.js — PostgreSQL Connection Pool (pg library)
// ============================================================
// WHAT CHANGED FROM MYSQL:
//  - Library: mysql2 → pg (node-postgres)
//  - Pool creation: mysql.createPool() → new Pool({})
//  - No database charset settings needed
//  - SSL can be enabled for cloud databases (Heroku, Neon, etc.)
// ============================================================

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 5432,   // PostgreSQL default port is 5432, not 3306
  user:     process.env.DB_USER     || 'postgres',   // default pg user is 'postgres', not 'root'
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'rbac_system',
  max: 10,                  // max connections in pool
  idleTimeoutMillis: 30000, // close idle connections after 30s
  // ssl: { rejectUnauthorized: false }  // Uncomment for cloud databases like Neon/Heroku
});

// Test connection on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ PostgreSQL connection failed:', err.message);
    process.exit(1);
  }
  console.log('✅ PostgreSQL connected successfully');
  release(); // return connection to pool
});

// ── KEY DIFFERENCE FROM MYSQL ─────────────────────────────────
// mysql2 uses:    pool.query(sql, params)  → returns [rows, fields]
// pg uses:        pool.query(sql, params)  → returns { rows, rowCount }
//
// So everywhere in controllers we change:
//   const [rows] = await pool.query(...)   ← MySQL
//   const { rows } = await pool.query(...) ← PostgreSQL

module.exports = pool;