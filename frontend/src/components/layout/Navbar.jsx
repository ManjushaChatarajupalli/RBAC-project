// ============================================================
// components/layout/Navbar.jsx — Top Navigation Bar
// ============================================================
// Shows: App name | Current user name + role | Logout button
// Always visible at the top of authenticated pages
// ============================================================

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ROLE_COLORS = {
  admin:      '#5B21B6',
  manager:    '#1E40AF',
  instructor: '#065F46',
  student:    '#92400E',
};

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav style={styles.navbar}>
      {/* Left: hamburger (mobile) + brand */}
      <div style={styles.left}>
        <button style={styles.hamburger} onClick={onToggleSidebar} aria-label="Toggle menu">
          ☰
        </button>
        <div style={styles.brand}>
          <span style={styles.brandIcon}>🔐</span>
          <span style={styles.brandName}>RBAC System</span>
        </div>
      </div>

      {/* Right: user info + logout */}
      <div style={styles.right}>
        {user && (
          <>
            <div style={styles.userInfo}>
              <div style={styles.avatar}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div style={styles.userText}>
                <span style={styles.userName}>{user.name}</span>
                <span style={{ ...styles.userRole, color: ROLE_COLORS[user.role] }}>
                  {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                </span>
              </div>
            </div>
            <button className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    position: 'fixed', top: 0, left: 0, right: 0,
    height: 'var(--navbar-h)', background: 'var(--surface)',
    borderBottom: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 20px', zIndex: 100, boxShadow: 'var(--shadow)',
  },
  left: { display: 'flex', alignItems: 'center', gap: 12 },
  brand: { display: 'flex', alignItems: 'center', gap: 8 },
  brandIcon: { fontSize: 20 },
  brandName: { fontWeight: 700, fontSize: 16, color: 'var(--primary)' },
  hamburger: {
    background: 'none', border: 'none', fontSize: 20,
    cursor: 'pointer', color: 'var(--text-muted)',
    display: 'none', // shown on mobile via media query workaround below
    padding: '4px 8px', borderRadius: 'var(--radius)',
  },
  right: { display: 'flex', alignItems: 'center', gap: 16 },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: '50%',
    background: 'var(--primary)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 14,
  },
  userText: { display: 'flex', flexDirection: 'column' },
  userName: { fontWeight: 600, fontSize: 13, color: 'var(--text)' },
  userRole: { fontSize: 11, fontWeight: 600, textTransform: 'capitalize' },
};

export default Navbar;