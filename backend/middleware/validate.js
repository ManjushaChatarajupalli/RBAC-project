// ============================================================
// middleware/validate.js — Input Validation Rules
// ============================================================
// WHAT IT DOES: Checks incoming data BEFORE it reaches the DB.
// Example: If someone tries to register with "abc" as email,
// this stops it right away and returns a clear error message.
// It's like a form checker — clean input in, clean data stored.
// ============================================================

const { body, validationResult } = require('express-validator');

// Run this after your validation rules to send errors
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

// ── Registration Rules ────────────────────────────────────────
const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),

  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['admin', 'manager', 'instructor', 'student'])
    .withMessage('Role must be: admin, manager, instructor, or student'),
];

// ── Login Rules ───────────────────────────────────────────────
const loginRules = [
  body('email').trim().isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
];

// ── Forgot Password Rules ─────────────────────────────────────
const forgotPasswordRules = [
  body('email').trim().isEmail().withMessage('Valid email required'),
];

// ── Reset Password Rules ──────────────────────────────────────
const resetPasswordRules = [
  body('token').notEmpty().withMessage('Reset token required'),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain letters and numbers'),
];

module.exports = {
  handleValidation,
  registerRules,
  loginRules,
  forgotPasswordRules,
  resetPasswordRules,
};