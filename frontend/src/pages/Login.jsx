// ============================================================
// pages/Login.jsx — Login Page
// ============================================================
// What happens here:
// 1. User enters email + password
// 2. We call authAPI.login()
// 3. On success: JWT token saved, user redirected based on role
//    - admin/manager → /dashboard
//    - instructor    → /students
//    - student       → /profile
// 4. On error: show error message
// ============================================================

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const [form, setForm]     = useState({ email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  // The page they were trying to reach before being redirected to login
  const from = location.state?.from?.pathname || null;

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError(''); // clear error on type
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(form.email, form.password);

      // Redirect to intended page or role-based default
      if (from) {
        navigate(from, { replace: true });
      } else {
        // Role-based redirect
        const routes = {
          admin:      '/dashboard',
          manager:    '/dashboard',
          instructor: '/students',
          student:    '/profile',
        };
        navigate(routes[user.role] || '/profile', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Logo / Header */}
        <div className="auth-logo">
          <div style={{ fontSize: 48 }}>🔐</div>
          <h1>Welcome Back</h1>
          <p>Sign in to your account</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-error mb-4">{error}</div>
        )}

        {/* Login Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-input"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-input"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          <div style={{ textAlign: 'right', marginTop: -8 }}>
            <Link to="/forgot-password" style={{ fontSize: 13 }}>
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-full"
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Signing in...</>
            ) : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register"><strong>Register here</strong></Link>
        </div>

        {/* Demo credentials hint */}
        <div style={{
          marginTop: 20, padding: '12px 16px',
          background: 'var(--primary-light)', borderRadius: 'var(--radius)',
          fontSize: 12, color: 'var(--primary)',
        }}>
          <strong>Demo Admin:</strong> admin@rbac.com / password
        </div>
      </div>
    </div>
  );
};

export default Login;