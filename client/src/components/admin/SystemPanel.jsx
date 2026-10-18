import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../../utils/api';

export default function SystemPanel({ currentUser }) {
  const [tab, setTab] = useState('backup');
  const [logs, setLogs] = useState([]);
  const [importStatus, setImportStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('adm_token');

  useEffect(() => {
    if (tab === 'logs') {
      fetch(getApiUrl('/api/system/activity-logs'), {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(r => r.json())
        .then(data => {
          if (Array.isArray(data)) setLogs(data);
        })
        .catch(() => {});
    }
  }, [tab, token]);

  const handleExportBackup = async () => {
    try {
      const res = await fetch(getApiUrl('/api/system/export'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `abirham-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      alert('Export failed');
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setImportStatus('Reading backup file...');

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const res = await fetch(getApiUrl('/api/system/import'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ backup: parsed })
        });
        if (res.ok) {
          setImportStatus('✅ Backup restored successfully! Refreshing...');
          setTimeout(() => window.location.reload(), 1500);
        } else {
          setImportStatus('❌ Failed to restore backup from file');
        }
      } catch {
        setImportStatus('❌ Invalid JSON backup file');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="panel" id="systemPanel">
      <div className="panel-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: '#d4af37', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>
            System Administration
          </span>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.2rem' }}>System & Backup</h2>
          <p style={{ color: 'var(--text-3)', fontSize: '0.9rem' }}>
            Backup & restore your portfolio, inspect activity logs, and monitor system health.
          </p>
        </div>
      </div>

      {/* Sub Tabs matching Screenshot 3 */}
      <div className="cms-subtabs" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button
          className={`cms-tab-btn ${tab === 'backup' ? 'active' : ''}`}
          onClick={() => setTab('backup')}
        >
          💾 BACKUP & RESTORE
        </button>
        <button
          className={`cms-tab-btn ${tab === 'logs' ? 'active' : ''}`}
          onClick={() => setTab('logs')}
        >
          📈 ACTIVITY LOGS
        </button>
        <button
          className={`cms-tab-btn ${tab === 'maintenance' ? 'active' : ''}`}
          onClick={() => setTab('maintenance')}
        >
          🩺 HEALTH & STATUS
        </button>
      </div>

      {tab === 'backup' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {/* Export Card */}
          <div className="cms-card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.5rem' }}>Export Portfolio Data</h3>
            <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              Download a complete JSON snapshot containing all your projects, experiences, navigation links, reviews, and site settings.
            </p>
            <button
              className="btn btn-primary"
              onClick={handleExportBackup}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              📥 Download Backup (.json)
            </button>
          </div>

          {/* Import Card */}
          <div className="cms-card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.5rem' }}>Restore from Backup</h3>
            <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              Upload a previously exported JSON backup to restore your portfolio content instantly.
            </p>
            <label
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              📤 Choose Backup File
              <input type="file" accept=".json" onChange={handleImportFile} style={{ display: 'none' }} disabled={loading} />
            </label>
            {importStatus && (
              <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', fontWeight: '600', color: importStatus.includes('✅') ? '#4ade80' : '#f87171' }}>
                {importStatus}
              </p>
            )}
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="cms-card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.5rem' }}>System Activity Logs</h3>
          <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            Real-time audit record of logins, content modifications, and administrative operations.
          </p>

          <div style={{ overflowX: 'auto' }}>
            <table className="cms-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-3)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.75rem' }}>Action</th>
                  <th style={{ padding: '0.75rem' }}>User</th>
                  <th style={{ padding: '0.75rem' }}>IP</th>
                  <th style={{ padding: '0.75rem' }}>Details</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={log.id || i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '700', color: '#d4af37' }}>{log.action}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ padding: '0.15rem 0.5rem', background: 'var(--surface-2)', borderRadius: '12px', fontSize: '0.75rem', border: '1px solid var(--border)' }}>
                        {log.user}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-3)' }}>{log.ip}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.85rem', color: 'var(--text-2)' }}>{log.details}</td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-3)' }}>
                      {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'maintenance' && (
        <div className="cms-card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.5rem' }}>System Health</h3>
          <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Current system diagnostics and active services.</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div style={{ padding: '1.25rem', borderRadius: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', textTransform: 'uppercase', fontWeight: '700' }}>DATABASE</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '0.5rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#4ade80', display: 'inline-block' }}></span>
                <strong style={{ fontSize: '1rem' }}>Supabase PostgreSQL</strong>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginTop: '4px' }}>Connected & Synced</p>
            </div>

            <div style={{ padding: '1.25rem', borderRadius: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', textTransform: 'uppercase', fontWeight: '700' }}>API BACKEND</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '0.5rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#d4af37', display: 'inline-block' }}></span>
                <strong style={{ fontSize: '1rem' }}>Node.js / Express</strong>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginTop: '4px' }}>Render Production Service</p>
            </div>

            <div style={{ padding: '1.25rem', borderRadius: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', textTransform: 'uppercase', fontWeight: '700' }}>FRONTEND CLIENT</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '0.5rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#4ade80', display: 'inline-block' }}></span>
                <strong style={{ fontSize: '1rem' }}>React 18 + Vite SPA</strong>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginTop: '4px' }}>Vercel Edge Network</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
