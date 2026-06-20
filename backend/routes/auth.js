// ============================================================
// routes/auth.js — Authentication Routes
// ============================================================
// WHAT IS A ROUTE?
// A route is like a URL + HTTP method combination.
// Example: POST /api/auth/login → triggers the login function
//
// FLOW: Request → Route → Middleware (validate) → Controller
// ============================================================

const express    = require('express');
const router     = express.Router();
const { authenticate }  = require('../middleware/auth');
const {
  registerRules,
  loginRules,
  forgotPasswordRules,
  resetPasswordRules,
  handleValidation
} = require('../middleware/validate');

const {
  register,
  login,
  forgotPassword,
  resetPassword,
  logout
} = require('../controllers/authController');

// POST /api/auth/register
// Validate → then register
router.post('/register', registerRules, handleValidation, register);

// POST /api/auth/login
router.post('/login', loginRules, handleValidation, login);

// POST /api/auth/forgot-password
router.post('/forgot-password', forgotPasswordRules, handleValidation, forgotPassword);

// POST /api/auth/reset-password
router.post('/reset-password', resetPasswordRules, handleValidation, resetPassword);

// POST /api/auth/logout  (requires being logged in)
router.post('/logout', authenticate, logout);

module.exports = router;