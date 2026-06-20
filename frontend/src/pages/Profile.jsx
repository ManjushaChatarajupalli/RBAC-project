// ============================================================
// pages/Profile.jsx — User Profile Page
// ============================================================
// Accessible by ALL roles (every user can view their own profile)
// Shows: name, email, role, last login, account status
// ============================================================

import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import AppLayout from '../components/layout/AppLayout';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await userAPI.getProfile();
        setProfile(res.data.data);
      } catch {
        setError('Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Never';
    return new Date(dateStr).toLocaleString('en-IN', {
      dateStyle: 'medium', timeStyle: 'short'
    });
  };

  if (loading) return <AppLayout><div className="loading-screen"><div className="spinner" /></div></AppLayout>;
  if (error)   return <AppLayout><div className="alert alert-error">{error}</div></AppLayout>;

  return (
    <AppLayout>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Your account information and status</p>
      </div>

      <div style={{ maxWidth: 600 }}>
        <div className="card">
          {/* Avatar + Name Header */}
          <div style={styles.profileHeader}>
            <div style={styles.avatar}>
              {profile?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={styles.profileName}>{profile?.name}</h2>
              <span className={`badge badge-${profile?.role}`}>{profile?.role}</span>
            </div>
          </div>

          <div className="divider" />

          {/* Info Fields */}
          <div style={styles.infoGrid}>
            <InfoRow icon="📧" label="Email"          value={profile?.email} />
            <InfoRow icon="🎭" label="Role"           value={<span className={`badge badge-${profile?.role}`}>{profile?.role}</span>} />
            <InfoRow icon="🟢" label="Account Status" value={
              <span className={`badge ${profile?.is_active ? 'badge-active' : 'badge-inactive'}`}>
                {profile?.is_active ? 'Active' : 'Inactive'}
              </span>
            } />
            <InfoRow icon="🕐" label="Last Login"     value={formatDate(profile?.last_login)} />
            <InfoRow icon="📅" label="Member Since"   value={formatDate(profile?.created_at)} />
          </div>
        </div>

        {/* Role Permissions Card */}
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-header">
            <div>
              <p className="card-title">Access Permissions</p>
              <p className="card-subtitle">What you can do with your role</p>
            </div>
          </div>
          <PermissionsDisplay role={profile?.role} />
        </div>
      </div>
    </AppLayout>
  );
};

const InfoRow = ({ icon, label, value }) => (
  <div style={styles.infoRow}>
    <div style={styles.infoLabel}>
      <span>{icon}</span>
      <span>{label}</span>
    </div>
    <div style={styles.infoValue}>{value}</div>
  </div>
);

const PERMISSIONS = {
  admin: [
    '✅ Full system access',
    '✅ Manage all users (create, edit, delete)',
    '✅ View dashboard analytics',
    '✅ Manage roles and permissions',
    '✅ View all student records',
  ],
  manager: [
    '✅ View dashboard analytics',
    '✅ View user statistics',
    '✅ View own profile',
    '❌ Cannot manage users directly',
    '❌ Cannot delete accounts',
  ],
  instructor: [
    '✅ View and manage student records',
    '✅ View own profile',
    '❌ Cannot access dashboard analytics',
    '❌ Cannot manage other instructors',
  ],
  student: [
    '✅ View own profile',
    '❌ Cannot view other users',
    '❌ Cannot access dashboard',
    '❌ No admin capabilities',
  ],
};

const PermissionsDisplay = ({ role }) => (
  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
    {(PERMISSIONS[role] || []).map((p, i) => (
      <li key={i} style={{ fontSize: 14, color: 'var(--text)' }}>{p}</li>
    ))}
  </ul>
);

const styles = {
  profileHeader: {
    display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20,
  },
  avatar: {
    width: 64, height: 64, borderRadius: '50%',
    background: 'var(--primary)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 26, fontWeight: 700,
  },
  profileName: { fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 4 },
  infoGrid: { display: 'flex', flexDirection: 'column', gap: 16, marginTop: 4 },
  infoRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 0', borderBottom: '1px solid var(--border)',
  },
  infoLabel: { display: 'flex', gap: 8, color: 'var(--text-muted)', fontSize: 13, alignItems: 'center' },
  infoValue: { fontSize: 14, fontWeight: 500, color: 'var(--text)' },
};

export default Profile;