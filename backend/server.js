// ============================================================
// server.js — Main Entry Point (The "Front Door" of the App)
// ============================================================
// WHAT IT DOES:
// 1. Creates the Express app
// 2. Connects middleware (cors, json parser, rate limiter)
// 3. Mounts all routes under /api/...
// 4. Starts listening on a port
//
// Think of it as the main switchboard that routes all
// incoming phone calls to the right department.
// ============================================================

require('dotenv').config();          // Load .env variables first
const express     = require('express');
const cors        = require('cors');
const rateLimit   = require('express-rate-limit');

const authRoutes  = require('./routes/auth');
const userRoutes  = require('./routes/users');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── MIDDLEWARE ────────────────────────────────────────────────

// CORS: Allow frontend (React on port 3000) to call this API
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Parse JSON request bodies
// Without this, req.body would be undefined
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting: Prevent brute-force attacks
// Example: If someone tries to login 100 times a minute → blocked
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // max 100 requests per window
  message: { success: false, message: 'Too many requests. Try again in 15 minutes.' }
});
app.use('/api/auth', limiter); // apply rate limit to auth endpoints

// ── ROUTES ────────────────────────────────────────────────────
// All auth routes → /api/auth/register, /api/auth/login, etc.
app.use('/api/auth', authRoutes);

// All user routes → /api/users/profile, /api/users/, etc.
app.use('/api/users', userRoutes);

// ── HEALTH CHECK ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'RBAC API is running!', timestamp: new Date() });
});

// ── 404 HANDLER ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ── GLOBAL ERROR HANDLER ──────────────────────────────────────
// Catches any unhandled errors from controllers
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ── START SERVER ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 RBAC Server running on http://localhost:${PORT}`);
  console.log(`📋 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;