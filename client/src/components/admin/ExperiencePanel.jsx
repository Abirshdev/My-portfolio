import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../../utils/api';

const DEFAULT_EXPERIENCES = [
  {
    id: '1',
    title: 'Full Stack Lead Developer',
    company: 'Smart Hospital Queue Management (SHQMS)',
    period: '2024 - Present',
    location: 'Bahir Dar, Ethiopia',
    description: 'Architected and built real-time healthcare queue management system. Developed live doctor and patient dashboards, triage routing, and automated SMS queue notifications.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO'],
    status: 'active'
  },
  {
    id: '2',
    title: 'Full Stack Software Engineer',
    company: 'Campus PC Monitoring System',
    period: '2023 - 2024',
    location: 'Bahir Dar University',
    description: 'Engineered student PC check-in/check-out security tracking system. Built role-based access for gatekeepers, automated barcode validation, and real-time audit logs.',
    tags: ['MongoDB', 'Express', 'React', 'Node.js', 'Tailwind CSS'],
    status: 'completed'
  },
  {
    id: '3',
    title: 'MERN Stack & Mobile Web Specialist',
    company: 'Smart Grocery Solutions',
    period: '2023 - 2024',
    location: 'Freelance / Remote',
    description: 'Designed and deployed intelligent grocery shopping and inventory tracking application with instant budget calculations, offline cart persistence, and clean UI.',
    tags: ['React', 'Node.js', 'MongoDB', 'Vercel'],
    status: 'completed'
  }
];

export default function ExperiencePanel() {
  const [experiences, setExperiences] = useState(DEFAULT_EXPERIENCES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    company: '',
    period: '',
    location: '',
    description: '',
    tags: '',
    status: 'active'
  });

  const token = localStorage.getItem('adm_token');

  useEffect(() => {
    fetch(getApiUrl('/api/experience'))
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setExperiences(data);
      })
      .catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const newExp = {
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
    };

    try {
      const res = await fetch(getApiUrl('/api/experience'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newExp)
      });
      const data = await res.json();
      setExperiences(prev => [data, ...prev]);
    } catch {
      setExperiences(prev => [{ ...newExp, id: Date.now().toString() }, ...prev]);
    }

    setForm({ title: '', company: '', period: '', location: '', description: '', tags: '', status: 'active' });
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience?')) return;
    try {
      await fetch(getApiUrl(`/api/experience/${id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}
    setExperiences(prev => prev.filter(e => e.id !== id));
  };

  const filtered = experiences.filter(exp => {
    const matchSearch = (exp.title + ' ' + exp.company + ' ' + exp.description).toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || exp.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="panel" id="experiencePanel">
      <div className="panel-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: '#d4af37', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>
            Portfolio CMS / Experience
          </span>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.2rem' }}>Experience</h2>
          <p style={{ color: 'var(--text-3)', fontSize: '0.9rem' }}>
            Manage your professional experience timeline
          </p>
        </div>
        <button
          className="btn btn-primary"
          style={{ padding: '0.55rem 1.25rem', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '6px' }}
          onClick={() => setShowModal(true)}
        >
          + Add Experience
        </button>
      </div>

      {/* Search & Filter Bar matching friend's Screenshot 2 */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }}>
            🔍
          </span>
          <input
            type="text"
            placeholder="Search experiences..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '0.7rem 1rem 0.7rem 2.5rem',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text)',
              fontSize: '0.9rem'
            }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{
            padding: '0.7rem 1.25rem',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text)',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Experience List or Empty State */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)' }}>
          <div style={{ width: '64px', height: '64px', margin: '0 auto 1rem', borderRadius: '16px', background: 'rgba(212, 175, 55, 0.1)', color: '#d4af37', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem' }}>
            💼
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.35rem' }}>No experiences found</h3>
          <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>Add your professional milestones and career timeline.</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            Add your first experience
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map(exp => (
            <div
              key={exp.id}
              style={{
                background: 'var(--surface)',
                borderRadius: '14px',
                padding: '1.5rem',
                border: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1.5rem',
                transition: 'all 0.2s',
                boxShadow: 'var(--shadow)'
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: '800' }}>{exp.title}</h3>
                  <span style={{
                    padding: '0.2rem 0.65rem',
                    borderRadius: '20px',
                    fontSize: '0.72rem',
                    fontWeight: '700',
                    background: exp.status === 'active' ? 'rgba(212, 175, 55, 0.15)' : 'var(--surface-2)',
                    color: exp.status === 'active' ? '#d4af37' : 'var(--text-3)',
                    border: `1px solid ${exp.status === 'active' ? '#d4af37' : 'var(--border)'}`
                  }}>
                    {exp.status === 'active' ? '● CURRENT' : 'COMPLETED'}
                  </span>
                </div>

                <div style={{ fontSize: '0.9rem', color: '#d4af37', fontWeight: '700', marginBottom: '0.5rem' }}>
                  {exp.company} <span style={{ color: 'var(--text-3)', fontWeight: '400' }}>• {exp.period} ({exp.location})</span>
                </div>

                <p style={{ fontSize: '0.88rem', color: 'var(--text-2)', lineHeight: '1.6', marginBottom: '0.75rem' }}>
                  {exp.description}
                </p>

                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {(exp.tags || []).map((tag, i) => (
                    <span key={i} style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-2)' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleDelete(exp.id)}
                style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '1.1rem', padding: '6px' }}
                title="Delete Experience"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Experience Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'var(--surface)', borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '520px', border: '1px solid var(--border-g)', boxShadow: '0 25px 60px rgba(0,0,0,0.5)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '1.25rem' }}>Add Experience</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '4px' }}>Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Senior MERN Stack Engineer"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '4px' }}>Company / Org</label>
                  <input
                    type="text"
                    placeholder="e.g. SHQMS Healthcare"
                    value={form.company}
                    onChange={e => setForm({ ...form, company: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '4px' }}>Period</label>
                  <input
                    type="text"
                    placeholder="e.g. 2024 - Present"
                    value={form.period}
                    onChange={e => setForm({ ...form, period: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '4px' }}>Location</label>
                <input
                  type="text"
                  placeholder="e.g. Bahir Dar, Ethiopia"
                  value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '4px' }}>Description</label>
                <textarea
                  rows="3"
                  placeholder="Describe key responsibilities and impact..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '4px' }}>Technologies (comma-separated)</label>
                <input
                  type="text"
                  placeholder="React, Node.js, Express, MongoDB"
                  value={form.tags}
                  onChange={e => setForm({ ...form, tags: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Experience
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
