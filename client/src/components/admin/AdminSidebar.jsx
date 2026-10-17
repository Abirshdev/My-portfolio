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
      <div className="sidebar-header">
        <span className="logo-icon">AD</span>
        <div>
          <strong>Admin Panel</strong>
          <small>Abirham Demilew</small>
        </div>
      </div>

      <nav className="sidebar-nav">
        <button
          className={`nav-item ${activePanel === 'analytics' ? 'active' : ''}`}
          onClick={() => { setActivePanel('analytics'); onClose(); }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          Analytics
        </button>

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

        {!isViewer && (
          <button
            className={`nav-item ${activePanel === 'settings' ? 'active' : ''}`}
            onClick={() => { setActivePanel('settings'); onClose(); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M4.93 19.07l1.41-1.41M19.07 19.07l-1.41-1.41M12 2v2M12 20v2M2 12h2M20 12h2" />
            </svg>
            Settings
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
            Users
          </button>
        )}
      </nav>

      <div className="sidebar-footer">
        <button className="btn-logout" onClick={onLogout}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Logout
        </button>

        <Link to="/" className="btn-viewsite">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          View Site
        </Link>
      </div>
    </aside>
  );
}
