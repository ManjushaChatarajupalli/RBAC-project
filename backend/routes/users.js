// ============================================================
// routes/users.js — User Management Routes (Protected)
// ============================================================
// ALL routes here require:
//  1. authenticate → valid JWT token
//  2. authorize    → correct role
//
// Role Permissions:
//  - Admin      → can do everything
//  - Manager    → dashboard stats only
//  - Instructor → see student list + own profile
//  - Student    → own profile only
// ============================================================

const express  = require('express');
const router   = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getProfile,
  getDashboardStats,
  getUsers,
  updateUser,
  deleteUser
} = require('../controllers/userController');

// GET /api/users/profile — any logged-in user can see own profile
router.get('/profile', authenticate, getProfile);

// GET /api/users/dashboard/stats — only admin and manager
router.get('/dashboard/stats', authenticate, authorize('admin', 'manager'), getDashboardStats);

// GET /api/users — admin sees all; instructor sees students
router.get('/', authenticate, authorize('admin', 'instructor'), getUsers);

// PUT /api/users/:id — admin only
router.put('/:id', authenticate, authorize('admin'), updateUser);

// DELETE /api/users/:id — admin only
router.delete('/:id', authenticate, authorize('admin'), deleteUser);

module.exports = router;