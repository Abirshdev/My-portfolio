import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../../utils/api';

export default function UsersPanel({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    username: '',
    password: '',
    role: 'admin'
  });

  const fetchUsers = () => {
    const token = localStorage.getItem('adm_token');
    fetch(getApiUrl('/api/auth/users'), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => setUsers(data || []))
      .catch(err => console.error('Error fetching users:', err));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('adm_token');
    try {
      const res = await fetch(getApiUrl('/api/auth/users'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add user');

      setShowForm(false);
      setForm({ username: '', password: '', role: 'admin' });
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (username) => {
    if (!window.confirm(`Delete user "${username}"?`)) return;
    const token = localStorage.getItem('adm_token');
    try {
      const res = await fetch(getApiUrl(`/api/auth/users/${username}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete user');
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const roleLabelMap = {
    superadmin: 'Super Admin',
    admin: 'Admin',
    viewer: 'Viewer'
  };

  return (
    <section className="panel active" id="panel-users">
      <div className="panel-header">
        <h3>User Management</h3>
        <button className="btn-sm btn-primary" onClick={() => setShowForm(s => !s)}>
          + Add User
        </button>
      </div>

      {showForm && (
        <div className="project-form-wrap" style={{ display: 'block' }}>
          <form className="project-form" onSubmit={handleSubmit}>
            <h4>Add New User</h4>
            <div className="form-row-2">
              <div className="field-group">
                <label>Username *</label>
                <input
                  type="text"
                  required
                  placeholder="admin"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                />
              </div>
              <div className="field-group">
                <label>Password *</label>
                <input
                  type="password"
                  required
                  minLength="6"
                  placeholder="min 6 characters"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                />
              </div>
            </div>

            <div className="field-group">
              <label>Role</label>
              <select
                value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
              >
                <option value="superadmin">Super Admin — full access incl. users</option>
                <option value="admin">Admin — full access</option>
                <option value="viewer">Viewer — analytics & messages only</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-sm btn-primary">Save User</button>
              <button type="button" className="btn-sm btn-outline" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="users-admin-list">
        {users.map(u => {
          const isMe = u.username === currentUser?.username;
          return (
            <div key={u.id || u.username} className="project-admin-card user-card">
              <div className="project-admin-info">
                <h4>
                  {u.username}
                  {isMe && <span className="you-badge" style={{ marginLeft: '8px', fontSize: '0.75rem', background: 'var(--primary)', color: 'white', padding: '2px 8px', borderRadius: '4px' }}>you</span>}
                </h4>
                <p>{new Date(u.created_at || Date.now()).toLocaleDateString()}</p>
              </div>

              <span className={`project-admin-cat role-${u.role}`}>
                {roleLabelMap[u.role] || u.role}
              </span>

              {!isMe && (
                <div className="project-admin-actions">
                  <button
                    className="btn-sm btn-icon btn-delete"
                    title="Delete"
                    onClick={() => handleDelete(u.username)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
