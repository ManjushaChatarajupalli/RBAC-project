// ============================================================
// pages/UserManagement.jsx — Admin User Management
// ============================================================
// Accessible by: Admin only
// Features:
//  - View all users in a table
//  - Toggle active/inactive status
//  - Change user role
//  - Delete a user
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import { userAPI } from '../services/api';
import AppLayout from '../components/layout/AppLayout';

const ROLES = ['admin', 'manager', 'instructor', 'student'];

const UserManagement = () => {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm]   = useState({});
  const [saving, setSaving]   = useState(false);
  const [message, setMessage] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      const res = await userAPI.getUsers();
      setUsers(res.data.data);
    } catch {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Start editing a user row
  const startEdit = (user) => {
    setEditingId(user.id);
    setEditForm({ name: user.name, role: user.role, is_active: user.is_active });
    setMessage('');
  };

  const cancelEdit = () => { setEditingId(null); setEditForm({}); };

  // Save updated user
  const saveEdit = async (userId) => {
    setSaving(true);
    try {
      await userAPI.updateUser(userId, editForm);
      setMessage('User updated successfully!');
      setEditingId(null);
      fetchUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  // Delete user with confirmation
  const handleDelete = async (userId, userName) => {
    if (!window.confirm(`Delete user "${userName}"? This cannot be undone.`)) return;
    try {
      await userAPI.deleteUser(userId);
      setMessage(`User "${userName}" deleted.`);
      fetchUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) return <AppLayout><div className="loading-screen"><div className="spinner" /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">View and manage all system users</p>
      </div>

      {message && (
        <div className={`alert ${message.includes('failed') || message.includes('Failed') ? 'alert-error' : 'alert-success'} mb-4`}>
          {message}
        </div>
      )}
      {error && <div className="alert alert-error mb-4">{error}</div>}

      <div className="card">
        <div className="card-header">
          <div>
            <p className="card-title">All Users ({users.length})</p>
            <p className="card-subtitle">Click Edit to modify a user</p>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, i) => (
                <tr key={user.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>

                  {/* Editable Name */}
                  <td>
                    {editingId === user.id ? (
                      <input
                        className="form-input" style={{ padding: '6px 10px', fontSize: 13 }}
                        value={editForm.name}
                        onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                      />
                    ) : (
                      <strong>{user.name}</strong>
                    )}
                  </td>

                  <td style={{ color: 'var(--text-muted)' }}>{user.email}</td>

                  {/* Editable Role */}
                  <td>
                    {editingId === user.id ? (
                      <select
                        className="form-select" style={{ padding: '6px 10px', fontSize: 13 }}
                        value={editForm.role}
                        onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}
                      >
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    ) : (
                      <span className={`badge badge-${user.role}`}>{user.role}</span>
                    )}
                  </td>

                  {/* Editable Status */}
                  <td>
                    {editingId === user.id ? (
                      <select
                        className="form-select" style={{ padding: '6px 10px', fontSize: 13 }}
                        value={editForm.is_active ? '1' : '0'}
                        onChange={e => setEditForm(p => ({ ...p, is_active: e.target.value === '1' }))}
                      >
                        <option value="1">Active</option>
                        <option value="0">Inactive</option>
                      </select>
                    ) : (
                      <span className={`badge ${user.is_active ? 'badge-active' : 'badge-inactive'}`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </td>

                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {user.last_login ? new Date(user.last_login).toLocaleDateString('en-IN') : 'Never'}
                  </td>

                  {/* Action Buttons */}
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {editingId === user.id ? (
                        <>
                          <button className="btn btn-success btn-sm" onClick={() => saveEdit(user.id)} disabled={saving}>
                            {saving ? '...' : 'Save'}
                          </button>
                          <button className="btn btn-ghost btn-sm" onClick={cancelEdit}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-outline btn-sm" onClick={() => startEdit(user)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(user.id, user.name)}>Delete</button>
                        </>
                      )}
                    </div>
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

export default UserManagement;