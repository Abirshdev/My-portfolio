import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../../utils/api';

export default function SettingsPanel() {
  // Password change state
  const [passForm, setPassForm] = useState({ currentPass: '', newPass: '', confirmPass: '' });
  const [passMsg, setPassMsg] = useState({ text: '', type: '' });

  // Portfolio info state
  const [infoForm, setInfoForm] = useState({
    name: 'Abirham Demilew',
    title: 'Full Stack Developer',
    email: 'abirhamdemilew@gmail.com',
    github: 'https://github.com/Abirshdev'
  });
  const [infoMsg, setInfoMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    fetch(getApiUrl('/api/settings'))
      .then(r => r.json())
      .then(data => {
        if (data.general) {
          setInfoForm({
            name: data.general.name || 'Abirham Demilew',
            title: data.general.title || 'Full Stack Developer',
            email: data.general.email || 'abirhamdemilew@gmail.com',
            github: data.general.github_url || 'https://github.com/Abirshdev'
          });
        }
      })
      .catch(() => {});
  }, []);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassMsg({ text: '', type: '' });

    if (passForm.newPass !== passForm.confirmPass) {
      setPassMsg({ text: 'New passwords do not match.', type: 'err' });
      return;
    }

    const token = localStorage.getItem('adm_token');
    try {
      const res = await fetch(getApiUrl('/api/auth/change-password'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          current_password: passForm.currentPass,
          new_password: passForm.newPass
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password');

      setPassMsg({ text: 'Password updated successfully!', type: 'ok' });
      setPassForm({ currentPass: '', newPass: '', confirmPass: '' });
    } catch (err) {
      setPassMsg({ text: err.message, type: 'err' });
    }
  };

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    setInfoMsg({ text: '', type: '' });
    const token = localStorage.getItem('adm_token');

    try {
      const res = await fetch(getApiUrl('/api/settings/general'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: infoForm.name,
          title: infoForm.title,
          email: infoForm.email,
          github_url: infoForm.github
        })
      });

      if (!res.ok) throw new Error('Failed to save settings');
      setInfoMsg({ text: 'Settings saved successfully!', type: 'ok' });
    } catch (err) {
      setInfoMsg({ text: err.message, type: 'err' });
    }
  };

  return (
    <section className="panel active" id="panel-settings">
      <div className="panel-header">
        <h3>Settings</h3>
      </div>

      <div className="settings-grid">
        {/* Change Password Card */}
        <div className="settings-card">
          <h4>Change Password</h4>
          <form className="settings-form" onSubmit={handlePasswordSubmit}>
            <div className="field-group">
              <label>Current Password</label>
              <input
                type="password"
                required
                value={passForm.currentPass}
                onChange={e => setPassForm(p => ({ ...p, currentPass: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label>New Password</label>
              <input
                type="password"
                required
                minLength="6"
                value={passForm.newPass}
                onChange={e => setPassForm(p => ({ ...p, newPass: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                required
                minLength="6"
                value={passForm.confirmPass}
                onChange={e => setPassForm(p => ({ ...p, confirmPass: e.target.value }))}
              />
            </div>
            <button type="submit" className="btn-sm btn-primary">
              Update Password
            </button>
            {passMsg.text && (
              <p className={`settings-msg ${passMsg.type}`}>{passMsg.text}</p>
            )}
          </form>
        </div>

        {/* Portfolio Info Card */}
        <div className="settings-card">
          <h4>Portfolio Info</h4>
          <form className="settings-form" onSubmit={handleInfoSubmit}>
            <div className="field-group">
              <label>Display Name</label>
              <input
                type="text"
                value={infoForm.name}
                onChange={e => setInfoForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label>Role / Title</label>
              <input
                type="text"
                value={infoForm.title}
                onChange={e => setInfoForm(f => ({ ...f, title: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label>Email</label>
              <input
                type="email"
                value={infoForm.email}
                onChange={e => setInfoForm(f => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label>GitHub URL</label>
              <input
                type="url"
                value={infoForm.github}
                onChange={e => setInfoForm(f => ({ ...f, github: e.target.value }))}
              />
            </div>
            <button type="submit" className="btn-sm btn-primary">
              Save Info
            </button>
            {infoMsg.text && (
              <p className={`settings-msg ${infoMsg.type}`}>{infoMsg.text}</p>
            )}
          </form>
        </div>

        {/* Branding Preview Card */}
        <div className="settings-card">
          <h4>Branding</h4>
          <div className="branding-row" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div className="branding-item">
              <p style={{ fontSize: '0.85rem', marginBottom: '8px', color: 'var(--text-2)' }}>Profile Picture</p>
              <img
                src="/profile.jpg"
                alt="Profile Preview"
                style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
              />
            </div>
            <div className="branding-item">
              <p style={{ fontSize: '0.85rem', marginBottom: '8px', color: 'var(--text-2)' }}>Current Favicon</p>
              <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                AD
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
