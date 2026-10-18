import React, { useState, useEffect } from 'react';
import { use3DTilt } from '../utils/use3DTilt';
import { trackProjectClick } from '../utils/analytics';
import { getApiUrl } from '../utils/api';

function ProjectCard({ project, index }) {
  const tiltRef = use3DTilt(10);

  const getGradient = (name, cat) => {
    if (name.includes('Hospital')) return 'linear-gradient(135deg, #d4af37, #b8860b)';
    if (name.includes('Grocery')) return 'linear-gradient(135deg, #e5a93c, #996515)';
    if (name.includes('Task')) return 'linear-gradient(135deg, #f59e0b, #d4af37)';
    if (name.includes('Commerce')) return 'linear-gradient(135deg, #cca43b, #855809)';
    return 'linear-gradient(135deg, #d4af37, #996515)';
  };

  const getPlaceholderIcon = (name) => {
    if (name.includes('Hospital')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" style={{ width: '48px', height: '48px' }}>
          <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      );
    }
    if (name.includes('Grocery')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" style={{ width: '48px', height: '48px' }}>
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 01-8 0" />
        </svg>
      );
    }
    if (name.includes('Task')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" style={{ width: '48px', height: '48px' }}>
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      );
    }
    if (name.includes('Portfolio')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" style={{ width: '48px', height: '48px' }}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M9 9h6M9 12h6M9 15h4" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" style={{ width: '48px', height: '48px' }}>
        <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    );
  };

  return (
    <div
      ref={tiltRef}
      className={`project-card ${project.is_featured ? 'featured' : ''}`}
      data-category={project.category}
      style={{ transitionDelay: `${index * 80}ms` }}
      onClick={() => trackProjectClick(project.name)}
    >
      {project.is_featured && <span className="featured-badge">Featured</span>}

      <div className="project-image">
        {project.image_url ? (
          <img
            src={project.image_url}
            alt={project.name}
            loading="lazy"
            width="800"
            height="600"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div className="placeholder-image" style={{ background: getGradient(project.name, project.category) }}>
            {getPlaceholderIcon(project.name)}
          </div>
        )}

        <div className="project-overlay">
          <div className="overlay-content">
            <h4>{project.name}</h4>
            <p>{project.description.slice(0, 50)}...</p>
            <div className="overlay-links">
              {project.live_url && project.live_url !== '#' && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="overlay-btn">
                  Live Demo
                </a>
              )}
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="overlay-btn overlay-btn-ghost">
                  GitHub
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="project-info">
        <h3>{project.name}</h3>
        <p>{project.description}</p>

        <div className="project-tags">
          {(project.tags || []).map((t, idx) => (
            <span key={idx} className="tag">{t}</span>
          ))}
        </div>

        <div className="project-links-row">
          {project.live_url && project.live_url !== '#' && (
            <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="project-link">
              Live Demo →
            </a>
          )}
          {project.github_url && (
            <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="project-link">
              GitHub →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(getApiUrl('/api/projects'))
      .then(r => r.json())
      .then(data => {
        // Defensively deduplicate by name to prevent any redundant project cards
        const unique = Array.isArray(data)
          ? Array.from(new Map(data.map(p => [p.name, p])).values())
          : [];
        setProjects(unique);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load projects from API, using defaults:', err);
        setLoading(false);
      });
  }, []);

  const filtered = projects
    .filter(p => !p.name.toLowerCase().includes('portfolio website'))
    .filter(p => filter === 'all' || p.category === filter);

  return (
    <section id="projects" className="projects reveal visible">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">My Work</span>
          <h2 className="section-title">Featured Projects</h2>
        </div>

        <div className="project-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'fullstack' ? 'active' : ''}`}
            onClick={() => setFilter('fullstack')}
          >
            Full Stack
          </button>
          <button
            className={`filter-btn ${filter === 'frontend' ? 'active' : ''}`}
            onClick={() => setFilter('frontend')}
          >
            Frontend
          </button>
          <button
            className={`filter-btn ${filter === 'backend' ? 'active' : ''}`}
            onClick={() => setFilter('backend')}
          >
            Backend
          </button>
        </div>

        <div className="projects-grid" id="projectsGrid">
          {filtered.map((proj, i) => (
            <ProjectCard key={proj.id || i} project={proj} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
