// ============================================================
// components/layout/Sidebar.jsx — Role-Based Sidebar Navigation
// ============================================================
// WHAT IT DOES:
// Shows different navigation links based on the user's role.
// - Admin sees: Dashboard, Users, Profile
// - Manager sees: Dashboard, Profile
// - Instructor sees: Students, Profile
// - Student sees: Profile only
//
// This is RBAC on the frontend: we hide menu items that
// the user doesn't have permission to access.
// (Note: Backend also enforces permissions — never rely only on UI!)
// ============================================================

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Define all navigation items with their allowed roles
const NAV_ITEMS = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: '📊',
    roles: ['admin', 'manager'], // only these roles see this link
  },
  {
    label: 'User Management',
    path: '/users',
    icon: '👥',
    roles: ['admin'],
  },
  {
    label: 'Student Records',
    path: '/students',
    icon: '🎓',
    roles: ['admin', 'instructor'],
  },
  {
    label: 'My Profile',
    path: '/profile',
    icon: '👤',
    roles: ['admin', 'manager', 'instructor', 'student'], // everyone
  },
  {
    label: 'Role Management',
    path: '/roles',
    icon: '🔑',
    roles: ['admin'],
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Filter nav items the current user is allowed to see
  const visibleItems = NAV_ITEMS.filter(item =>
    item.roles.includes(user?.role)
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      {/* Overlay for mobile (click outside to close) */}
      {isOpen && (
        <div style={styles.overlay} onClick={onClose} />
      )}

      <aside style={{ ...styles.sidebar, ...(isOpen ? styles.sidebarOpen : {}) }}>
        {/* Header */}
        <div style={styles.sidebarHeader}>
          <div style={styles.logo}>
            <span style={{ fontSize: 24 }}>🔐</span>
            <div>
              <div style={styles.logoTitle}>RBAC System</div>
              <div style={styles.logoSub}>Access Control</div>
            </div>
          </div>
        </div>

        {/* Role Badge */}
        <div style={styles.roleSection}>
          <span className={`badge badge-${user?.role}`}>
            {user?.role}
          </span>
          <span style={styles.roleName}>{user?.name}</span>
        </div>

        <div style={styles.divider} />

        {/* Navigation Links */}
        <nav style={styles.nav}>
          <p style={styles.navLabel}>Navigation</p>
          {visibleItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              style={({ isActive }) => ({
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {}),
              })}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom logout */}
        <div style={styles.sidebarFooter}>
          <div style={styles.divider} />
          <button style={styles.logoutBtn} onClick={handleLogout}>
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>
    </>
  );
};

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
    zIndex: 149, display: 'none',
    '@media (maxWidth: 768px)': { display: 'block' },
  },
  sidebar: {
    position: 'fixed', top: 0, left: 0, bottom: 0,
    width: 'var(--sidebar-w)', background: 'var(--surface)',
    borderRight: '1px solid var(--border)', zIndex: 150,
    display: 'flex', flexDirection: 'column',
    transition: 'transform 0.25s ease',
    overflowY: 'auto',
  },
  sidebarOpen: { transform: 'translateX(0)' },
  sidebarHeader: { padding: '20px 16px 12px' },
  logo: { display: 'flex', alignItems: 'center', gap: 10 },
  logoTitle: { fontWeight: 700, fontSize: 15, color: 'var(--primary)' },
  logoSub: { fontSize: 11, color: 'var(--text-muted)' },
  roleSection: { padding: '8px 16px 12px', display: 'flex', flexDirection: 'column', gap: 4 },
  roleName: { fontSize: 13, fontWeight: 500, color: 'var(--text)', paddingLeft: 2 },
  divider: { height: 1, background: 'var(--border)', margin: '0 16px' },
  nav: { flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 },
  navLabel: {
    fontSize: 10, fontWeight: 700, color: 'var(--text-light)',
    textTransform: 'uppercase', letterSpacing: '0.8px',
    padding: '4px 10px 8px',
  },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 12px', borderRadius: 'var(--radius)',
    color: 'var(--text-muted)', fontWeight: 500, fontSize: 14,
    textDecoration: 'none', transition: 'all 0.15s ease',
  },
  navItemActive: {
    background: 'var(--primary-light)', color: 'var(--primary)',
    fontWeight: 600,
  },
  navIcon: { fontSize: 16, width: 20, textAlign: 'center' },
  sidebarFooter: { padding: '8px 8px 16px' },
  logoutBtn: {
    width: '100%', padding: '10px 12px',
    background: 'none', border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 10,
    color: 'var(--danger)', fontWeight: 500, fontSize: 14,
    borderRadius: 'var(--radius)', transition: 'background 0.15s',
  },
};

export default Sidebar;