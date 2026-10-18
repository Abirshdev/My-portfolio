import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminSidebar({
  activePanel,
  setActivePanel,
  userRole = 'superadmin',
  unreadCount = 0,
  onLogout,
  isOpen = false,
  onClose
}) {
  const isViewer = userRole === 'viewer';
  const isSuper = userRole === 'superadmin';

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`} id="sidebar">
      {/* Header matching friend's Screenshot */}
      <div className="sidebar-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img
            src="/profile.jpg"
            alt="Abirham"
            style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #d4af37' }}
          />
          <div>
            <strong style={{ fontSize: '0.95rem', display: 'block', lineHeight: '1.2' }}>Abirham</strong>
            <small style={{ fontSize: '0.72rem', color: '#d4af37', fontWeight: '700', letterSpacing: '0.04em' }}>PORTFOLIO CMS</small>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav" style={{ padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {/* GROUP: DASHBOARD */}
        <div className="nav-group-label" style={{ fontSize: '0.68rem', fontWeight: '800', color: 'var(--text-3)', padding: '0.6rem 0.75rem 0.2rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          DASHBOARD
        </div>

        <button
          className={`nav-item ${activePanel === 'analytics' ? 'active' : ''}`}
          onClick={() => { setActivePanel('analytics'); onClose(); }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          Analytics & Overview
        </button>

        {/* GROUP: PORTFOLIO CMS */}
        <div className="nav-group-label" style={{ fontSize: '0.68rem', fontWeight: '800', color: 'var(--text-3)', padding: '0.8rem 0.75rem 0.2rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          PORTFOLIO CMS
        </div>

        <button
          className={`nav-item ${activePanel === 'navigation' ? 'active' : ''}`}
          onClick={() => { setActivePanel('navigation'); onClose(); }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
          Navigation
        </button>

        <button
          className={`nav-item ${activePanel === 'experience' ? 'active' : ''}`}
          onClick={() => { setActivePanel('experience'); onClose(); }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
          Experience
        </button>

        {!isViewer && (
          <button
            className={`nav-item ${activePanel === 'projects' ? 'active' : ''}`}
            onClick={() => { setActivePanel('projects'); onClose(); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            Projects
          </button>
        )}

        <button
          className={`nav-item ${activePanel === 'messages' ? 'active' : ''}`}
          onClick={() => { setActivePanel('messages'); onClose(); }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Messages
          {unreadCount > 0 && (
            <span className="badge" id="unreadBadge">
              {unreadCount}
            </span>
          )}
        </button>

        {/* GROUP: SYSTEM & ACCOUNT */}
        <div className="nav-group-label" style={{ fontSize: '0.68rem', fontWeight: '800', color: 'var(--text-3)', padding: '0.8rem 0.75rem 0.2rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          SYSTEM & TOOLS
        </div>

        {!isViewer && (
          <button
            className={`nav-item ${activePanel === 'system' ? 'active' : ''}`}
            onClick={() => { setActivePanel('system'); onClose(); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
              <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
              <line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" />
            </svg>
            Backup & Logs
          </button>
        )}

        {!isViewer && (
          <button
            className={`nav-item ${activePanel === 'settings' ? 'active' : ''}`}
            onClick={() => { setActivePanel('settings'); onClose(); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M4.93 19.07l1.41-1.41M19.07 19.07l-1.41-1.41M12 2v2M12 20v2M2 12h2M20 12h2" />
            </svg>
            Settings & Brand
          </button>
        )}

        {isSuper && (
          <button
            className={`nav-item ${activePanel === 'users' ? 'active' : ''}`}
            onClick={() => { setActivePanel('users'); onClose(); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Admin Users
          </button>
        )}
      </nav>

      {/* Footer matching friend's Screenshot */}
      <div className="sidebar-footer" style={{ marginTop: 'auto', padding: '1rem', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#d4af37', display: 'inline-block' }}></span>
            <small style={{ fontWeight: '700', fontSize: '0.78rem', textTransform: 'uppercase', color: '#d4af37' }}>{userRole}</small>
          </div>
          <button
            className="btn-logout"
            onClick={onLogout}
            style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
            title="Sign out"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>

        <Link to="/" className="btn-viewsite" style={{ width: '100%', justifyContent: 'center' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          View My Portfolio
        </Link>
      </div>
    </aside>
  );
}
