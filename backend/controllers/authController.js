// ============================================================
// controllers/authController.js — Auth Logic (PostgreSQL version)
// ============================================================
// KEY CHANGE FROM MYSQL:
//   MySQL:      const [rows] = await pool.query(sql, params)
//   PostgreSQL: const { rows } = await pool.query(sql, params)
//
//   MySQL:      ? placeholders    →  INSERT INTO users VALUES (?, ?, ?)
//   PostgreSQL: $1 $2 $3 placeholders → INSERT INTO users VALUES ($1, $2, $3)
//
//   MySQL:      result.insertId  →  Use RETURNING id clause in PostgreSQL
// ============================================================

const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const pool    = require('../config/db');
const { sendResetEmail } = require('../utils/email');

// ── REGISTER ──────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // $1 placeholder instead of ?
    const { rows: existing } = await pool.query(
      'SELECT id FROM users WHERE email = $1', [email]
    );
    if (existing.length) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { rows: roleRows } = await pool.query(
      'SELECT id FROM roles WHERE name = $1', [role]
    );
    if (!roleRows.length) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }

    // RETURNING id → PostgreSQL way to get the inserted row's ID
    const { rows: inserted } = await pool.query(
      'INSERT INTO users (name, email, password, role_id) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, email, hashedPassword, roleRows[0].id]
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully! Please login.',
      userId: inserted[0].id   // from RETURNING clause
    });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Registration failed. Try again.' });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────
const login = async (req, res) => {
  const { email, password } = req.body;
  const ip        = req.ip;
  const userAgent = req.headers['user-agent'];

  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, u.password, u.is_active, r.name AS role
       FROM users u JOIN roles r ON u.role_id = r.id
       WHERE u.email = $1`,
      [email]
    );

    const logFailed = async (reason, userId = null) => {
      await pool.query(
        'INSERT INTO login_history (user_id, email, status, ip_address, user_agent, failure_reason) VALUES ($1,$2,$3,$4,$5,$6)',
        [userId, email, 'failed', ip, userAgent, reason]
      );
    };

    if (!rows.length) {
      await logFailed('User not found');
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = rows[0];
    if (!user.is_active) {
      await logFailed('Account deactivated', user.id);
      return res.status(401).json({ success: false, message: 'Account is deactivated.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await logFailed('Wrong password', user.id);
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await pool.query(
      'INSERT INTO sessions (user_id, token_hash, ip_address, user_agent, expires_at) VALUES ($1,$2,$3,$4,$5)',
      [user.id, token.slice(-20), ip, userAgent, expiresAt]
    );

    await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);
    await pool.query(
      'INSERT INTO login_history (user_id, email, status, ip_address, user_agent) VALUES ($1,$2,$3,$4,$5)',
      [user.id, email, 'success', ip, userAgent]
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed. Try again.' });
  }
};

// ── FORGOT PASSWORD ───────────────────────────────────────────
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const { rows } = await pool.query('SELECT id, name FROM users WHERE email = $1', [email]);

    if (!rows.length) {
      return res.json({ success: true, message: 'If this email exists, a reset link was sent.' });
    }

    const user       = rows[0];
    const resetToken = uuidv4();
    const expires    = new Date(Date.now() + 60 * 60 * 1000);

    await pool.query(
      'UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE id = $3',
      [resetToken, expires, user.id]
    );

    await sendResetEmail(email, user.name, resetToken);
    res.json({ success: true, message: 'Password reset link sent to your email.' });

  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ success: false, message: 'Failed to send reset email.' });
  }
};

// ── RESET PASSWORD ────────────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // NOW() works in both MySQL and PostgreSQL
    const { rows } = await pool.query(
      'SELECT id FROM users WHERE reset_token = $1 AND reset_token_expires > NOW()',
      [token]
    );

    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      'UPDATE users SET password = $1, reset_token = NULL, reset_token_expires = NULL WHERE id = $2',
      [hashedPassword, rows[0].id]
    );

    res.json({ success: true, message: 'Password reset successfully! Please login.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ success: false, message: 'Password reset failed.' });
  }
};

// ── LOGOUT ───────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    await pool.query('DELETE FROM sessions WHERE user_id = $1', [req.user.id]);
    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Logout failed.' });
  }
};

module.exports = { register, login, forgotPassword, resetPassword, logout };