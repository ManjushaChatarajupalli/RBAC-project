// ============================================================
// controllers/userController.js — User Logic (PostgreSQL version)
// ============================================================
// Changes from MySQL version:
//   - const [rows] = ...   →  const { rows } = ...
//   - ? placeholders       →  $1 $2 $3 placeholders
//   - DATE_SUB(NOW(), INTERVAL 7 DAY)  →  NOW() - INTERVAL '7 days'
//   - SUM(status = 'x')    →  SUM(CASE WHEN status='x' THEN 1 ELSE 0 END)
//   - COALESCE works the same in both
// ============================================================

const pool = require('../config/db');

// ── GET PROFILE ───────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, r.name AS role,
              u.is_active, u.last_login, u.created_at
       FROM users u JOIN roles r ON u.role_id = r.id
       WHERE u.id = $1`,
      [req.user.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
};

// ── DASHBOARD STATS ───────────────────────────────────────────
const getDashboardStats = async (req, res) => {
  try {
    // COUNT returns bigint in PG → parse to int
    const { rows: [{ total }] } = await pool.query('SELECT COUNT(*) AS total FROM users');
    const { rows: [{ active }] } = await pool.query('SELECT COUNT(*) AS active FROM users WHERE is_active = true');

    const { rows: byRole } = await pool.query(
      `SELECT r.name AS role, COUNT(u.id) AS count
       FROM roles r LEFT JOIN users u ON r.id = u.role_id
       GROUP BY r.name`
    );

    // PostgreSQL INTERVAL syntax: INTERVAL '7 days' (not INTERVAL 7 DAY)
    // SUM with conditional: CASE WHEN ... (MySQL shorthand SUM(col='val') won't work in PG)
    const { rows: loginStats } = await pool.query(
      `SELECT DATE(created_at) AS date,
              SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) AS successful,
              SUM(CASE WHEN status = 'failed'  THEN 1 ELSE 0 END) AS failed
       FROM login_history
       WHERE created_at >= NOW() - INTERVAL '7 days'
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    );

    const { rows: recentLogins } = await pool.query(
      `SELECT lh.email, lh.status, lh.ip_address, lh.created_at, u.name
       FROM login_history lh
       LEFT JOIN users u ON lh.user_id = u.id
       ORDER BY lh.created_at DESC
       LIMIT 10`
    );

    res.json({
      success: true,
      data: {
        totalUsers:    parseInt(total),
        activeUsers:   parseInt(active),
        inactiveUsers: parseInt(total) - parseInt(active),
        usersByRole:   byRole.map(r => ({ ...r, count: parseInt(r.count) })),
        loginStats,
        recentLogins
      }
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch statistics.' });
  }
};

// ── GET ALL USERS ─────────────────────────────────────────────
const getUsers = async (req, res) => {
  try {
    let query = `
      SELECT u.id, u.name, u.email, r.name AS role,
             u.is_active, u.last_login, u.created_at
      FROM users u JOIN roles r ON u.role_id = r.id
    `;
    const params = [];

    if (req.user.role === 'instructor') {
      query += ' WHERE r.name = $1';
      params.push('student');
    }

    query += ' ORDER BY u.created_at DESC';

    const { rows } = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

// ── UPDATE USER ───────────────────────────────────────────────
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, is_active } = req.body;

    let roleId;
    if (role) {
      const { rows: roleRows } = await pool.query('SELECT id FROM roles WHERE name = $1', [role]);
      if (!roleRows.length) return res.status(400).json({ success: false, message: 'Invalid role.' });
      roleId = roleRows[0].id;
    }

    await pool.query(
      `UPDATE users SET
         name      = COALESCE($1, name),
         role_id   = COALESCE($2, role_id),
         is_active = COALESCE($3, is_active)
       WHERE id = $4`,
      [name || null, roleId || null, is_active !== undefined ? is_active : null, id]
    );

    res.json({ success: true, message: 'User updated successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update user.' });
  }
};

// ── DELETE USER ───────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ success: false, message: "You can't delete your own account." });
    }
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete user.' });
  }
};

// ── AUTH MIDDLEWARE USES THIS TOO ─────────────────────────────
// middleware/auth.js also queries users — update that file too!

module.exports = { getProfile, getDashboardStats, getUsers, updateUser, deleteUser };