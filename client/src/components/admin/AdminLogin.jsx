import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiUrl } from '../../utils/api';

export default function AdminLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(getApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });

      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error('Backend server is waking up or starting. Please wait 15 seconds and try again.');
      }

      if (!res.ok) throw new Error(data?.error || 'Invalid username or password');

      localStorage.setItem('adm_token', data.token);
      localStorage.setItem('adm_user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen" id="loginScreen">
      <div className="login-card">
        <div className="login-logo">
          <span className="logo-icon">AD</span>
        </div>
        <h1 className="login-title">Admin Panel</h1>
        <p className="login-sub">Abirham Demilew Portfolio</p>

        <form className="login-form" onSubmit={handleSubmit} autoComplete="off">
          <div className="field-group">
            <label htmlFor="adminUser">Username</label>
            <div className="field-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <input
                type="text"
                id="adminUser"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="adminPass">Password</label>
            <div className="field-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type={showPass ? 'text' : 'password'}
                id="adminPass"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="toggle-pass"
                aria-label="Toggle password visibility"
                onClick={() => setShowPass(p => !p)}
              >
                {showPass ? (
                  <svg className="eye-hide" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg className="eye-show" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ fontSize: '0.78rem', color: '#71717a', marginTop: '1.25rem', textAlign: 'center' }}>
          Default login: <span style={{ color: '#d4af37', fontWeight: '700' }}>admin</span> / <span style={{ color: '#d4af37', fontWeight: '700' }}>admin123</span>
        </p>

        <Link to="/" className="back-link">← Back to Portfolio</Link>
      </div>
    </div>
  );
}
