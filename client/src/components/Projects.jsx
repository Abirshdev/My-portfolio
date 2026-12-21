import React, { lazy, Suspense, useState } from 'react';
import Dialog from './Dialog';
import ProjectCarousel from './projects/ProjectCarousel';
import ProjectFilterBar from './projects/ProjectFilterBar';
import { ProjectArt, ProjectLinks } from './projects/ProjectMedia';
import { availableFilters, categories, emptyFilters, filterProjects } from '../data/projectFilters';
import '../styles/projects.css';

const CaseStudy = lazy(() => import('./projects/CaseStudy'));
const Architecture = lazy(() => import('./projects/Architecture'));

export function ProjectDialog({ project, onClose }) {
  const [technical, setTechnical] = useState(false);
  return (
    <Dialog label={project.name} className="project-dialog" onClose={onClose}>
      {!project.is_featured && <ProjectArt project={project} />}
      <div className="detail-copy">
        <span className="eyebrow">{project.is_featured ? 'Engineering case study' : (categories[project.category] || project.category) + ' project'}</span>
        <h2>{project.name}</h2>
        {project.is_featured && (
          <div className="switcher project-views" role="group" aria-label="Project details view">
            <button aria-pressed={!technical} aria-controls="project-details" onClick={() => setTechnical(false)}>Overview</button>
            <button aria-pressed={technical} aria-controls="project-details" onClick={() => setTechnical(true)}>
              Architecture &amp; trade-offs
            </button>
          </div>
        )}
        <div className="work-actions"><ProjectLinks project={project} /></div>
        <div id="project-details">
          {technical ? (
            <Suspense fallback={<p role="status">Loading architecture…</p>}><Architecture project={project} /></Suspense>
          ) : <>
            {project.is_featured
              ? <Suspense fallback={<p role="status">Loading case study…</p>}><CaseStudy project={project} /></Suspense>
              : <p>{project.description}</p>}
            <div className="tags">{project.tags?.map(tag => <span key={tag} className="tag">{tag}</span>)}</div>
          </>}
        </div>
      </div>
    </Dialog>
  );
}

export default function Projects({ projects, status, retry, onProject, filters, onFilters }) {
  const featured = projects.filter(project => project.is_featured);
  const showAll = filters !== null || !featured.length;
  const groups = showAll ? availableFilters(projects) : [];
  const activeFilters = filters ?? emptyFilters;
  const slides = showAll ? filterProjects(projects, activeFilters, groups) : featured;

  function clear() {
    onFilters(emptyFilters);
    document.getElementById('project-search')?.focus();
  }

  return (
    <section id="projects" aria-label="Projects" tabIndex={-1}>
      <div className="container" id="all-projects" tabIndex={-1}>
        {showAll && <ProjectFilterBar filters={activeFilters} groups={groups} onChange={onFilters} />}
        {status === 'loading' && <p role="status" className="sr-only">Refreshing projects…</p>}
        <ProjectCarousel key={showAll ? 'all' : 'featured'} slides={slides} onProject={onProject}
          showAll={showAll} hasFeatured={featured.length > 0}>
          <div className="project-empty">
            <h3>No matching projects</h3>
            <p>Try another name, technology or project status.</p>
            <button className="btn btn-outline" onClick={clear}>Clear filters</button>
          </div>
        </ProjectCarousel>
        {showAll && status === 'error' && <p className="work-notice" role="status">
          Showing saved projects. <button className="retry" onClick={retry}>Refresh list</button>
        </p>}
      </div>
    </section>
  );
}
