import React, { useState, useEffect } from 'react';
import AdminLogin from '../components/admin/AdminLogin';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminTopbar from '../components/admin/AdminTopbar';
import AnalyticsPanel from '../components/admin/AnalyticsPanel';
import MessagesPanel from '../components/admin/MessagesPanel';
import ProjectsPanel from '../components/admin/ProjectsPanel';
import UsersPanel from '../components/admin/UsersPanel';
import SettingsPanel from '../components/admin/SettingsPanel';
import NavigationPanel from '../components/admin/NavigationPanel';
import ExperiencePanel from '../components/admin/ExperiencePanel';
import SystemPanel from '../components/admin/SystemPanel';
import { getApiUrl } from '../utils/api';
import adminStyles from '../styles/admin.css?inline';

export default function AdminPage() {
  return <><style>{adminStyles}</style><Dashboard /></>;
}

function Dashboard() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('adm_user')) || null;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem('adm_token'));
  });

  const [activePanel, setActivePanel] = useState('analytics');
  const [unreadCount, setUnreadCount] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adm_token');
    if (token) {
      fetch(getApiUrl('/api/auth/me'), {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(r => {
          if (!r.ok) throw new Error('Token expired');
          return r.json();
        })
        .then(data => {
          setUser(data.user);
          setIsAuthenticated(true);
        })
        .catch(() => {
          localStorage.removeItem('adm_token');
          localStorage.removeItem('adm_user');
          setIsAuthenticated(false);
          setUser(null);
        });
    }
  }, []);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('adm_token');
    localStorage.removeItem('adm_user');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  const role = user?.role || 'superadmin';
  const canManage = role !== 'viewer';

  return (
    <div className="dashboard" id="dashboard" style={{ display: 'flex' }}>
      <AdminSidebar
        activePanel={activePanel}
        setActivePanel={setActivePanel}
        userRole={role}
        unreadCount={unreadCount}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="main-content">
        <AdminTopbar
          activePanel={activePanel}
          user={user}
          onToggleSidebar={() => setIsSidebarOpen(s => !s)}
        />

        {activePanel === 'analytics' && <AnalyticsPanel />}
        {activePanel === 'navigation' && canManage && <NavigationPanel />}
        {activePanel === 'experience' && canManage && <ExperiencePanel />}
        {activePanel === 'projects' && canManage && <ProjectsPanel />}
        {activePanel === 'messages' && (
          <MessagesPanel canManage={canManage} onUnreadChange={setUnreadCount} />
        )}
        {activePanel === 'system' && canManage && <SystemPanel currentUser={user} />}
        {activePanel === 'settings' && canManage && <SettingsPanel />}
        {activePanel === 'users' && role === 'superadmin' && (
          <UsersPanel currentUser={user} />
        )}
      </main>
    </div>
  );
}
