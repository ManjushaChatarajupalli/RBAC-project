// ============================================================
// pages/Dashboard.jsx — Analytics Dashboard
// ============================================================
// Accessible by: Admin, Manager
// Shows: Total Users, Active Users, Users by Role, Login Stats
// Uses Recharts library for bar/pie charts
// ============================================================

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { userAPI } from '../services/api';
import AppLayout from '../components/layout/AppLayout';

// Colors for pie chart slices (one per role)
const ROLE_COLORS = {
  admin:      '#5B21B6',
  manager:    '#1E40AF',
  instructor: '#065F46',
  student:    '#92400E',
};
const PIE_PALETTE = ['#5B21B6', '#1E40AF', '#065F46', '#92400E'];

const Dashboard = () => {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await userAPI.getDashboardStats();
        setStats(res.data.data);
      } catch {
        setError('Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <AppLayout><div className="loading-screen"><div className="spinner" /></div></AppLayout>;
  if (error)   return <AppLayout><div className="alert alert-error">{error}</div></AppLayout>;

  // Format login stats for bar chart
  const loginChartData = stats.loginStats.map(d => ({
    date:       new Date(d.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    Successful: parseInt(d.successful),
    Failed:     parseInt(d.failed),
  }));

  return (
    <AppLayout>
      <div className="page-header">
        <h1 className="page-title">Dashboard Analytics</h1>
        <p className="page-subtitle">System-wide statistics and activity overview</p>
      </div>

      {/* ── Stat Summary Cards ──────────────────────────────── */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <StatCard icon="👥" label="Total Users"    value={stats.totalUsers}   color="var(--primary)" />
        <StatCard icon="✅" label="Active Users"   value={stats.activeUsers}  color="var(--accent)" />
        <StatCard icon="🔴" label="Inactive Users" value={stats.inactiveUsers} color="var(--danger)" />
        <StatCard icon="📊" label="Roles"          value={stats.usersByRole?.length} color="var(--warning)" />
      </div>

      {/* ── Charts Row ──────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>

        {/* Users by Role — Pie Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <p className="card-title">Users by Role</p>
              <p className="card-subtitle">Distribution across all roles</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={stats.usersByRole}
                dataKey="count" nameKey="role"
                cx="50%" cy="50%" outerRadius={80}
                label={({ role, percent }) => `${role} ${(percent * 100).toFixed(0)}%`}
              >
                {stats.usersByRole.map((entry, i) => (
                  <Cell key={i} fill={PIE_PALETTE[i % PIE_PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Login Stats — Bar Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <p className="card-title">Login Activity (Last 7 Days)</p>
              <p className="card-subtitle">Successful vs failed logins</p>
            </div>
          </div>
          {loginChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={loginChartData}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Successful" fill="var(--accent)" radius={[4,4,0,0]} />
                <Bar dataKey="Failed"     fill="var(--danger)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              No login activity yet
            </div>
          )}
        </div>
      </div>

      {/* ── Role Breakdown Table ─────────────────────────────── */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <p className="card-title">Role Distribution</p>
            <p className="card-subtitle">User count per role</p>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Users</th>
                <th>% of Total</th>
                <th>Distribution</th>
              </tr>
            </thead>
            <tbody>
              {stats.usersByRole.map(r => {
                const pct = stats.totalUsers > 0 ? ((r.count / stats.totalUsers) * 100).toFixed(1) : 0;
                return (
                  <tr key={r.role}>
                    <td><span className={`badge badge-${r.role}`}>{r.role}</span></td>
                    <td><strong>{r.count}</strong></td>
                    <td>{pct}%</td>
                    <td>
                      <div style={{ background: 'var(--border)', borderRadius: 4, height: 6, width: '100%', maxWidth: 150 }}>
                        <div style={{
                          background: ROLE_COLORS[r.role] || 'var(--primary)',
                          width: `${pct}%`, height: '100%', borderRadius: 4
                        }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Recent Login History ─────────────────────────────── */}
      <div className="card">
        <div className="card-header">
          <div>
            <p className="card-title">Recent Login Activity</p>
            <p className="card-subtitle">Last 10 login attempts</p>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>User</th><th>Email</th><th>Status</th><th>Time</th></tr>
            </thead>
            <tbody>
              {stats.recentLogins.map((log, i) => (
                <tr key={i}>
                  <td>{log.name || '—'}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{log.email}</td>
                  <td>
                    <span className={`badge ${log.status === 'success' ? 'badge-active' : 'badge-inactive'}`}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {new Date(log.created_at).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
};

const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-label">{label}</div>
    <div className="stat-value" style={{ color }}>{value ?? '—'}</div>
  </div>
);

export default Dashboard;