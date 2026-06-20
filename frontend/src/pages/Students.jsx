// ============================================================
// pages/Students.jsx — Student Records (Instructor + Admin)
// ============================================================
// Accessible by: Admin, Instructor
// Instructors can ONLY see students (enforced on backend too)
// Admins can see all users here as well
// ============================================================

import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';

const Students = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [search, setSearch]     = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await userAPI.getUsers();
        setStudents(res.data.data);
      } catch {
        setError('Failed to load student records.');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  // Filter by search term (name or email)
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <AppLayout><div className="loading-screen"><div className="spinner" /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="page-header">
        <h1 className="page-title">
          {user?.role === 'instructor' ? 'Student Records' : 'All Users'}
        </h1>
        <p className="page-subtitle">
          {user?.role === 'instructor'
            ? 'View all enrolled students'
            : 'View users accessible to instructors'}
        </p>
      </div>

      {error && <div className="alert alert-error mb-4">{error}</div>}

      <div className="card">
        <div className="card-header">
          <div>
            <p className="card-title">Records ({filtered.length})</p>
          </div>
          {/* Search box */}
          <input
            className="form-input"
            style={{ width: 240 }}
            placeholder="🔍  Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            {search ? 'No results found.' : 'No records available.'}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Last Login</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={styles.miniAvatar}>
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                        <strong>{s.name}</strong>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{s.email}</td>
                    <td><span className={`badge badge-${s.role}`}>{s.role}</span></td>
                    <td>
                      <span className={`badge ${s.is_active ? 'badge-active' : 'badge-inactive'}`}>
                        {s.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(s.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {s.last_login
                        ? new Date(s.last_login).toLocaleDateString('en-IN')
                        : 'Never'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

const styles = {
  miniAvatar: {
    width: 32, height: 32, borderRadius: '50%',
    background: 'var(--primary-light)', color: 'var(--primary)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 13,
  },
};

export default Students;