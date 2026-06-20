// ============================================================
// pages/Roles.jsx — Role Management Info Page (Admin)
// ============================================================
// Shows all roles, their permissions, and which users have each role
// This is a READ-ONLY reference page for the admin
// ============================================================

import React from 'react';
import AppLayout from '../components/layout/AppLayout';

const ROLE_DEFINITIONS = [
  {
    name: 'admin',
    label: 'Administrator',
    icon: '⚙️',
    color: '#5B21B6',
    bg: '#EDE9FE',
    description: 'Full unrestricted access to all system features.',
    permissions: [
      'Register & login',
      'View own profile',
      'View dashboard analytics',
      'View & manage all users',
      'Change user roles',
      'Activate / deactivate accounts',
      'Delete users',
      'View student records',
      'View role management page',
    ],
    pages: ['/dashboard', '/users', '/students', '/profile', '/roles'],
  },
  {
    name: 'manager',
    label: 'Manager',
    icon: '💼',
    color: '#1E40AF',
    bg: '#DBEAFE',
    description: 'Dashboard access for reporting and monitoring.',
    permissions: [
      'Register & login',
      'View own profile',
      'View dashboard analytics',
    ],
    pages: ['/dashboard', '/profile'],
  },
  {
    name: 'instructor',
    label: 'Instructor',
    icon: '📚',
    color: '#065F46',
    bg: '#D1FAE5',
    description: 'Can view and monitor student records.',
    permissions: [
      'Register & login',
      'View own profile',
      'View student records',
    ],
    pages: ['/students', '/profile'],
  },
  {
    name: 'student',
    label: 'Student',
    icon: '🎓',
    color: '#92400E',
    bg: '#FEF3C7',
    description: 'Can only access their personal profile.',
    permissions: [
      'Register & login',
      'View own profile',
    ],
    pages: ['/profile'],
  },
];

const Roles = () => {
  return (
    <AppLayout>
      <div className="page-header">
        <h1 className="page-title">Role Management</h1>
        <p className="page-subtitle">Overview of all roles and their permissions</p>
      </div>

      {/* Hierarchy visual */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <p className="card-title">Access Hierarchy</p>
            <p className="card-subtitle">Higher role = more permissions</p>
          </div>
        </div>
        <div style={styles.hierarchy}>
          {ROLE_DEFINITIONS.map((role, i) => (
            <div key={role.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ ...styles.hierarchyBadge, background: role.bg, color: role.color }}>
                {role.icon} {role.label}
              </div>
              {i < ROLE_DEFINITIONS.length - 1 && (
                <span style={{ color: 'var(--text-light)', fontSize: 18 }}>→</span>
              )}
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
          Each lower role is a <strong>subset</strong> of the roles above it in terms of access.
        </p>
      </div>

      {/* Role cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {ROLE_DEFINITIONS.map(role => (
          <div key={role.name} className="card" style={{ borderTop: `3px solid ${role.color}` }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ ...styles.roleIcon, background: role.bg, color: role.color }}>
                {role.icon}
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 15, color: role.color }}>{role.label}</p>
                <code style={styles.roleCode}>{role.name}</code>
              </div>
            </div>

            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
              {role.description}
            </p>

            {/* Permissions */}
            <div style={{ marginBottom: 16 }}>
              <p style={styles.sectionLabel}>Permissions</p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {role.permissions.map((p, i) => (
                  <li key={i} style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--accent)', marginTop: 1 }}>✓</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Accessible Pages */}
            <div>
              <p style={styles.sectionLabel}>Accessible Pages</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {role.pages.map(page => (
                  <code key={page} style={styles.pageTag}>{page}</code>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* JWT explanation card */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <p className="card-title">🔐 How Authentication & Authorization Works</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          {[
            { step: '1', title: 'User Logs In', desc: 'Sends email + password to POST /api/auth/login' },
            { step: '2', title: 'JWT Created', desc: 'Server verifies credentials, creates a signed JWT token containing userId + role' },
            { step: '3', title: 'Token Stored', desc: 'Frontend saves token in localStorage and attaches it to every API request' },
            { step: '4', title: 'Route Protected', desc: 'Backend middleware reads token, verifies signature, checks role before allowing access' },
          ].map(item => (
            <div key={item.step} style={styles.stepCard}>
              <div style={styles.stepNumber}>{item.step}</div>
              <div>
                <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{item.title}</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

const styles = {
  hierarchy: {
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8,
  },
  hierarchyBadge: {
    padding: '8px 16px', borderRadius: 'var(--radius)',
    fontWeight: 600, fontSize: 13,
  },
  roleIcon: {
    width: 44, height: 44, borderRadius: 'var(--radius)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 20,
  },
  roleCode: {
    fontSize: 11, background: 'var(--bg)', padding: '2px 6px',
    borderRadius: 4, color: 'var(--text-muted)',
  },
  sectionLabel: {
    fontSize: 10, fontWeight: 700, color: 'var(--text-light)',
    textTransform: 'uppercase', letterSpacing: '0.8px',
    marginBottom: 8,
  },
  pageTag: {
    fontSize: 11, background: 'var(--primary-light)',
    color: 'var(--primary)', padding: '3px 8px',
    borderRadius: 4,
  },
  stepCard: {
    display: 'flex', gap: 12, alignItems: 'flex-start',
    padding: '14px', background: 'var(--bg)',
    borderRadius: 'var(--radius)', border: '1px solid var(--border)',
  },
  stepNumber: {
    width: 28, height: 28, minWidth: 28, borderRadius: '50%',
    background: 'var(--primary)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 13,
  },
};

export default Roles;