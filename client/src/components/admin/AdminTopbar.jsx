import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

export default function AdminTopbar({ activePanel, user, onToggleSidebar }) {
  const { theme, toggleTheme } = useTheme();

  const breadcrumbMap = {
    analytics: { group: 'Dashboard', page: 'Analytics & Overview' },
    navigation: { group: 'Portfolio CMS', page: 'Navigation Management' },
    experience: { group: 'Portfolio CMS', page: 'Experience & Career Timeline' },
    projects: { group: 'Portfolio CMS', page: 'Featured Projects' },
    messages: { group: 'Portfolio CMS', page: 'Inquiries & Messages' },
    system: { group: 'System & Tools', page: 'Backup, Restore & Audit Logs' },
    settings: { group: 'System & Tools', page: 'Settings & Brand Config' },
    users: { group: 'System & Tools', page: 'Admin Users & RBAC' }
  };

  const roleLabelMap = {
    superadmin: 'Super Admin',
    admin: 'Admin',
    viewer: 'Viewer'
  };

  const username = user?.username || 'admin';
  const role = user?.role || 'superadmin';
  const currentCrumb = breadcrumbMap[activePanel] || { group: 'Dashboard', page: 'Overview' };

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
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

        <div className="topbar-breadcrumbs" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-3)' }}>
            <span>{currentCrumb.group}</span>
            <span>/</span>
            <span style={{ color: '#d4af37', fontWeight: '600' }}>{currentCrumb.page}</span>
          </div>
          <h2 className="topbar-title" style={{ margin: '0.15rem 0 0', fontSize: '1.25rem', fontWeight: '700' }}>
            {currentCrumb.page}
          </h2>
        </div>
      </div>

      <div className="topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '0.45rem 0.85rem',
            borderRadius: '8px',
            fontSize: '0.8rem',
            fontWeight: '600',
            border: '1px solid var(--border)',
            background: 'var(--card-bg)',
            color: 'var(--text-1)',
            textDecoration: 'none',
            transition: 'all 0.2s'
          }}
          title="Open live site in new tab"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '14px', height: '14px', color: '#d4af37' }}>
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          <span className="hide-on-mobile">Live Portfolio</span>
        </Link>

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
          <div className="admin-avatar" style={{ border: '2px solid #d4af37', background: 'rgba(212,175,55,0.15)', color: '#d4af37', fontWeight: '700' }}>
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="topbar-user-meta">
            <strong id="topbarUserName">{username}</strong>
            <span className="role-badge" id="topbarRole" style={{ background: 'rgba(212,175,55,0.12)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.25)' }}>
              {roleLabelMap[role] || role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
