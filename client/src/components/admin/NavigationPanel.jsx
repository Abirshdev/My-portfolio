import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../../utils/api';

const DEFAULT_NAV = [
  { id: '1', title: 'Home', section_id: 'home', url: '#home', order: 0, is_visible: true, is_active: true },
  { id: '2', title: 'About', section_id: 'about', url: '#about', order: 1, is_visible: true, is_active: false },
  { id: '3', title: 'Experience', section_id: 'experience', url: '#experience', order: 2, is_visible: true, is_active: false },
  { id: '4', title: 'Projects', section_id: 'projects', url: '#projects', order: 3, is_visible: true, is_active: false },
  { id: '5', title: 'Skills', section_id: 'skills', url: '#skills', order: 4, is_visible: true, is_active: false },
  { id: '6', title: 'Reviews', section_id: 'testimonials', url: '#testimonials', order: 5, is_visible: true, is_active: false },
  { id: '7', title: 'Blog', section_id: 'blog', url: '#blog', order: 6, is_visible: true, is_active: false },
  { id: '8', title: 'Contact', section_id: 'contact', url: '#contact', order: 7, is_visible: true, is_active: false }
];

export default function NavigationPanel() {
  const [tab, setTab] = useState('menu');
  const [items, setItems] = useState(DEFAULT_NAV);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [msg, setMsg] = useState('');

  const token = localStorage.getItem('adm_token');

  useEffect(() => {
    fetch(getApiUrl('/api/navigation'))
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setItems(data);
      })
      .catch(() => {});
  }, []);

  const toggleVisibility = (id) => {
    const updated = items.map(item =>
      item.id === id ? { ...item, is_visible: !item.is_visible } : item
    );
    setItems(updated);
    saveNavigation(updated);
  };

  const moveOrder = (idx, dir) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(newIdx, 0, moved);
    const withOrder = reordered.map((item, i) => ({ ...item, order: i }));
    setItems(withOrder);
    saveNavigation(withOrder);
  };

  const deleteItem = (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    const filtered = items.filter(i => i.id !== id);
    setItems(filtered);
    saveNavigation(filtered);
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;
    const newItem = {
      id: Date.now().toString(),
      title: newTitle,
      section_id: newTitle.toLowerCase().replace(/\s+/g, '-'),
      url: newUrl,
      order: items.length,
      is_visible: true,
      is_active: false
    };
    const updated = [...items, newItem];
    setItems(updated);
    saveNavigation(updated);
    setNewTitle('');
    setNewUrl('');
    setShowAddForm(false);
  };

  const saveNavigation = async (newItems) => {
    try {
      await fetch(getApiUrl('/api/navigation'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ items: newItems })
      });
      setMsg('Navigation saved live!');
      setTimeout(() => setMsg(''), 2500);
    } catch {
      setMsg('Saved locally');
    }
  };

  return (
    <div className="panel" id="navigationPanel">
      <div className="panel-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: '#d4af37', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>
            Portfolio CMS / Navigation
          </span>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.2rem' }}>Navigation Management</h2>
          <p style={{ color: 'var(--text-3)', fontSize: '0.9rem' }}>
            Full control over the public navbar — menu items, logo, colors, responsive behavior, and more.
          </p>
        </div>
        {msg && <span style={{ color: '#d4af37', fontWeight: '700', fontSize: '0.85rem' }}>{msg}</span>}
      </div>

      {/* Sub Tabs like Friend's CMS */}
      <div className="cms-subtabs" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button
          className={`cms-tab-btn ${tab === 'menu' ? 'active' : ''}`}
          onClick={() => setTab('menu')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
            <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
          MENU ITEMS
        </button>
        <button
          className={`cms-tab-btn ${tab === 'settings' ? 'active' : ''}`}
          onClick={() => setTab('settings')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          NAVBAR SETTINGS
        </button>
        <button
          className={`cms-tab-btn ${tab === 'logo' ? 'active' : ''}`}
          onClick={() => setTab('logo')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          LOGO
        </button>
        <button
          className={`cms-tab-btn ${tab === 'components' ? 'active' : ''}`}
          onClick={() => setTab('components')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
          </svg>
          COMPONENTS
        </button>
      </div>

      {tab === 'menu' && (
        <div className="cms-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Menu Items</h3>
              <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>
                Create, order, and toggle visibility for public navigation links.
              </p>
            </div>
            <button
              className="btn btn-primary"
              style={{ padding: '0.45rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={() => setShowAddForm(s => !s)}
            >
              + Add Menu Item
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddItem} style={{ background: 'var(--surface-2)', padding: '1rem', borderRadius: '10px', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end', border: '1px solid var(--border-g)' }}>
              <div style={{ flex: 1, minWidth: '150px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', marginBottom: '4px' }}>Title</label>
                <input
                  type="text"
                  placeholder="e.g. Certifications"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }}
                  required
                />
              </div>
              <div style={{ flex: 1, minWidth: '150px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', marginBottom: '4px' }}>URL / Target</label>
                <input
                  type="text"
                  placeholder="e.g. #certifications"
                  value={newUrl}
                  onChange={e => setNewUrl(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.55rem 1.25rem', fontSize: '0.85rem' }}>
                Add
              </button>
              <button type="button" className="btn btn-secondary" style={{ padding: '0.55rem 1rem', fontSize: '0.85rem' }} onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
            </form>
          )}

          {/* Styled Table matching friend's Screenshot 1 */}
          <div style={{ overflowX: 'auto' }}>
            <table className="cms-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-3)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '0.75rem' }}>Order</th>
                  <th style={{ padding: '0.75rem' }}>Title</th>
                  <th style={{ padding: '0.75rem' }}>Section ID</th>
                  <th style={{ padding: '0.75rem' }}>URL</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>Visible</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '0.75rem', color: 'var(--text-3)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <button
                          onClick={() => moveOrder(idx, -1)}
                          disabled={idx === 0}
                          style={{ background: 'none', border: 'none', color: idx === 0 ? '#52525b' : '#d4af37', cursor: idx === 0 ? 'default' : 'pointer' }}
                          title="Move up"
                        >
                          ▲
                        </button>
                        <button
                          onClick={() => moveOrder(idx, 1)}
                          disabled={idx === items.length - 1}
                          style={{ background: 'none', border: 'none', color: idx === items.length - 1 ? '#52525b' : '#d4af37', cursor: idx === items.length - 1 ? 'default' : 'pointer' }}
                          title="Move down"
                        >
                          ▼
                        </button>
                        <span style={{ fontSize: '0.8rem', marginLeft: '4px' }}>{item.order}</span>
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem', fontWeight: '700' }}>
                      {item.title}
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-3)', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                      {item.section_id}
                    </td>
                    <td style={{ padding: '0.75rem', color: '#d4af37', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                      {item.url}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <button
                        onClick={() => toggleVisibility(item.id)}
                        style={{
                          background: item.is_visible ? 'rgba(212, 175, 55, 0.15)' : 'rgba(113, 113, 122, 0.2)',
                          color: item.is_visible ? '#d4af37' : '#71717a',
                          border: `1px solid ${item.is_visible ? '#d4af37' : '#52525b'}`,
                          borderRadius: '20px',
                          padding: '0.2rem 0.6rem',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        {item.is_visible ? '👁 Visible' : 'Hidden'}
                      </button>
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                      <button
                        onClick={() => deleteItem(item.id)}
                        style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '4px 8px' }}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="cms-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>Navbar Settings</h3>
          <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Configure navbar glassmorphism, sticky behavior, and theme switches.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '10px' }}>
              <strong>Sticky Navigation</strong>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: '4px' }}>Keep navbar pinned to top during soft scroll.</p>
              <span style={{ color: '#d4af37', fontWeight: '700', fontSize: '0.85rem' }}>Active (Sticky)</span>
            </div>
            <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '10px' }}>
              <strong>Scroll Progress Bar</strong>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: '4px' }}>Gold shimmering indicator tracking scroll position.</p>
              <span style={{ color: '#d4af37', fontWeight: '700', fontSize: '0.85rem' }}>Active (Glow Bar)</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'logo' && (
        <div className="cms-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>Brand Logo & Emblem</h3>
          <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Manage your monogram icon and brand title.</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '14px', background: 'linear-gradient(135deg, #d4af37, #b8860b)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: '800' }}>
              AD
            </div>
            <div>
              <strong>Abirham Demilew</strong>
              <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>Monogram Initials: AD (Metallic Gold & Pure White)</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'components' && (
        <div className="cms-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>Navbar Components</h3>
          <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginBottom: '1rem' }}>Active quick tools embedded in your header:</p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>✨ Theme Switcher (Dark Onyx / Warm White)</li>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>✨ Mobile Drawer Menu with soft slide-in</li>
            <li style={{ padding: '0.5rem 0' }}>✨ Soft Scroll Anchor Interceptors</li>
          </ul>
        </div>
      )}
    </div>
  );
}
