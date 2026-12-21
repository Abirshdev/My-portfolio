import React, { useState, useEffect } from 'react';
import { projectStatus } from '../../data/projectFilters';
import { getApiUrl } from '../../utils/api';

export default function ProjectsPanel() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [form, setForm] = useState({
    name: '',
    category: 'fullstack',
    status: 'in_progress',
    description: '',
    live_url: '',
    github_url: '',
    tags: ''
  });

  const fetchProjects = () => {
    fetch(getApiUrl('/api/projects'))
      .then(r => r.json())
      .then(data => setProjects(Array.isArray(data) ? data : []))
      .catch(err => console.error('Error fetching projects:', err));
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleOpenAdd = () => {
    setEditingProject(null);
    setForm({
      name: '',
      category: 'fullstack',
      status: 'in_progress',
      description: '',
      live_url: '',
      github_url: '',
      tags: ''
    });
    setShowForm(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProject(p);
    setForm({
      name: p.name,
      category: p.category,
      status: projectStatus(p),
      description: p.description,
      live_url: p.live_url || '',
      github_url: p.github_url || '',
      tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || '')
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('adm_token');
    const isEdit = Boolean(editingProject);
    const url = isEdit ? getApiUrl(`/api/projects/${editingProject.id}`) : getApiUrl('/api/projects');
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (res.status === 409) throw new Error('Apply the project status migration before saving this status.');
      if (!res.ok) throw new Error('Failed to save project');

      setShowForm(false);
      fetchProjects();
    } catch (err) {
      alert(err.message || 'Error saving project');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    const token = localStorage.getItem('adm_token');
    try {
      await fetch(getApiUrl(`/api/projects/${id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchProjects();
    } catch (err) {
      alert('Failed to delete project');
    }
  };

  return (
    <section className="panel active" id="panel-projects">
      <div className="panel-header">
        <h3>Project Manager</h3>
        <button className="btn-sm btn-primary" onClick={handleOpenAdd}>
          + Add Project
        </button>
      </div>

      {showForm && (
        <div className="project-form-wrap" style={{ display: 'block' }}>
          <form className="project-form" onSubmit={handleSubmit}>
            <h4>{editingProject ? 'Edit Project' : 'Add New Project'}</h4>
            <div className="form-row-2">
              <div className="field-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  required
                  placeholder="My Awesome Project"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="field-group">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                >
                  <option value="fullstack">Full Stack</option>
                  <option value="frontend">Frontend</option>
                  <option value="backend">Backend</option>
                </select>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="project-status">Project status</label>
              <select id="project-status" value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="in_progress">In Progress</option>
                <option value="live">Live</option>
              </select>
            </div>
            <div className="field-group">
              <label>Description *</label>
              <textarea
                rows="3"
                required
                placeholder="Describe the project..."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              ></textarea>
            </div>

            <div className="form-row-2">
              <div className="field-group">
                <label>Live URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.live_url}
                  onChange={e => setForm(f => ({ ...f, live_url: e.target.value }))}
                />
              </div>
              <div className="field-group">
                <label>GitHub URL</label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={form.github_url}
                  onChange={e => setForm(f => ({ ...f, github_url: e.target.value }))}
                />
              </div>
            </div>

            <div className="field-group">
              <label>Tech Stack (comma separated)</label>
              <input
                type="text"
                placeholder="React, Node.js, MongoDB"
                value={form.tags}
                onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-sm btn-primary">
                {editingProject ? 'Update Project' : 'Save Project'}
              </button>
              <button
                type="button"
                className="btn-sm btn-outline"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="projects-admin-list">
        {projects.length === 0 ? (
          <p className="empty-state">No projects added yet.</p>
        ) : (
          projects.map(p => (
            <div key={p.id} className="project-admin-card">
              <div className="project-admin-info">
                <h4>{p.name}</h4>
                <p>{p.description}</p>
              </div>
              <span className="project-admin-cat">{p.category}</span>
              <div className="project-admin-actions">
                <button
                  className="btn-sm btn-icon btn-outline"
                  title="Edit"
                  onClick={() => handleOpenEdit(p)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button
                  className="btn-sm btn-icon btn-delete"
                  title="Delete"
                  onClick={() => handleDelete(p.id)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
