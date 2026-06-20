// ============================================================
// pages/Register.jsx — User Registration Page
// ============================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const ROLES = [
  { value: 'student',    label: '🎓 Student',    desc: 'Access personal profile' },
  { value: 'instructor', label: '📚 Instructor',  desc: 'Manage student records' },
  { value: 'manager',    label: '💼 Manager',     desc: 'Dashboard & user access' },
  { value: 'admin',      label: '⚙️ Admin',       desc: 'Full system access' },
];

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '' });
  const [errors, setErrors]   = useState({});
  const [success, setSuccess] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    setApiError('');
  };

  // Client-side validation
  const validate = () => {
    const errs = {};
    if (!form.name.trim())   errs.name     = 'Name is required';
    if (!form.email)          errs.email    = 'Email is required';
    if (!form.password)       errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Minimum 6 characters';
    if (!form.role)           errs.role     = 'Please select a role';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await authAPI.register(form);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) {
        // Map server field errors into our errors state
        const mapped = {};
        serverErrors.forEach(e => { mapped[e.field] = e.message; });
        setErrors(mapped);
      } else {
        setApiError(err.response?.data?.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 500 }}>
        <div className="auth-logo">
          <div style={{ fontSize: 48 }}>📝</div>
          <h1>Create Account</h1>
          <p>Join the RBAC System</p>
        </div>

        {success  && <div className="alert alert-success mb-4">{success}</div>}
        {apiError && <div className="alert alert-error mb-4">{apiError}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Name */}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              name="name" type="text" className={`form-input ${errors.name ? 'error' : ''}`}
              placeholder="John Doe" value={form.name} onChange={handleChange}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              name="email" type="email" className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="you@example.com" value={form.email} onChange={handleChange}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              name="password" type="password" className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="Min. 6 characters with letters & numbers" value={form.password} onChange={handleChange}
            />
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          {/* Role selector — cards */}
          <div className="form-group">
            <label className="form-label">Select Role</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {ROLES.map(r => (
                <label
                  key={r.value}
                  style={{
                    padding: '10px 12px', borderRadius: 'var(--radius)',
                    border: `1.5px solid ${form.role === r.value ? 'var(--primary)' : 'var(--border)'}`,
                    background: form.role === r.value ? 'var(--primary-light)' : 'var(--surface)',
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  <input
                    type="radio" name="role" value={r.value}
                    checked={form.role === r.value}
                    onChange={handleChange}
                    style={{ display: 'none' }}
                  />
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{r.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{r.desc}</div>
                </label>
              ))}
            </div>
            {errors.role && <span className="form-error">{errors.role}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login"><strong>Sign in</strong></Link>
        </div>
      </div>
    </div>
  );
};

export default Register;