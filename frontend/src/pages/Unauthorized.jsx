// ============================================================
// pages/Unauthorized.jsx — 403 Access Denied Page
// ============================================================
// Shown when a logged-in user tries to access a page
// their role does not permit.
// Example: A student navigating to /dashboard
// ============================================================

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Unauthorized = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Role-based home page
  const homeRoute = {
    admin:      '/dashboard',
    manager:    '/dashboard',
    instructor: '/students',
    student:    '/profile',
  }[user?.role] || '/profile';

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.iconWrapper}>🚫</div>
        <h1 style={styles.code}>403</h1>
        <h2 style={styles.title}>Access Denied</h2>
        <p style={styles.message}>
          You don't have permission to view this page.<br />
          Your current role is <strong>{user?.role}</strong>.
        </p>
        <div style={styles.actions}>
          <button
            className="btn btn-primary"
            onClick={() => navigate(homeRoute)}
          >
            Go to My Home Page
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    background: 'var(--bg)', padding: 24,
  },
  card: {
    background: 'var(--surface)', borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)',
    padding: '48px 40px', textAlign: 'center', maxWidth: 440, width: '100%',
  },
  iconWrapper: { fontSize: 56, marginBottom: 8 },
  code:  { fontSize: 64, fontWeight: 800, color: 'var(--danger)', lineHeight: 1 },
  title: { fontSize: 22, fontWeight: 700, color: 'var(--text)', margin: '8px 0' },
  message: { color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.6, marginBottom: 28 },
  actions: { display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' },
};

export default Unauthorized;