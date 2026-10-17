import React from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function AdminTopbar({ activePanel, user, onToggleSidebar }) {
  const { theme, toggleTheme } = useTheme();

  const titleMap = {
    analytics: 'Analytics',
    messages: 'Messages',
    projects: 'Projects',
    settings: 'Settings',
    users: 'Users'
  };

  const roleLabelMap = {
    superadmin: 'Super Admin',
    admin: 'Admin',
    viewer: 'Viewer'
  };

  const username = user?.username || 'admin';
  const role = user?.role || 'superadmin';

  return (
    <header className="topbar">
      <button
        className="sidebar-toggle"
        id="sidebarToggle"
        aria-label="Toggle sidebar"
        onClick={onToggleSidebar}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <h2 className="topbar-title">{titleMap[activePanel] || 'Dashboard'}</h2>

      <div className="topbar-actions">
        <button
          className="theme-toggle-admin"
          aria-label="Toggle theme"
          onClick={toggleTheme}
        >
          <svg className="sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
          <svg className="moon-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>

        <div className="topbar-user">
          <div className="admin-avatar">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="topbar-user-meta">
            <strong id="topbarUserName">{username}</strong>
            <span className="role-badge" id="topbarRole">
              {roleLabelMap[role] || role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
