import React, { lazy, Suspense, useState } from 'react';
import { use3DTilt } from '../utils/use3DTilt';
import { trackProjectClick } from '../utils/analytics';
import Icon from './Icon';
import Dialog from './Dialog';
import '../styles/projects.css';

import SelectedWork from './projects/SelectedWork';
import ProjectFilterBar from './projects/ProjectFilterBar';
import { availableFilters, categories, emptyFilters, filterProjects, statuses, projectStatus } from '../data/projectFilters';

const CaseStudy = lazy(() => import('./projects/CaseStudy'));
const Architecture = lazy(() => import('./projects/Architecture'));

function ProjectArt({ project }) {
  const [failed, setFailed] = useState(false);
  if (project.image_url && !failed) {
    return <div className="project-art"><img alt={project.name + ' preview'} loading="lazy"
      onError={() => setFailed(true)} src={project.image_url} width="812" height="537" /></div>;
  }
  const hospital = project.name.includes('Hospital');
  const grocery = project.name.includes('Grocery');
  const task = project.name.includes('Task');
  const path = hospital ? 'M-40 50H22L34 31 46 82 61 9 73 50H140'
    : grocery ? 'M50 80V42C26 44 21 25 18 12Q54 9 50 42M50 57Q52 26 84 25Q87 60 50 57M19 65H81L72 89H28Z'
    : task ? 'M24 49 44 69 80 30M80 56V84H14V17H68'
    : 'M20 29H80L86 88H14ZM36 40V24a14 14 0 0 1 28 0V40';
  return (
    <div className={'project-art graphic ' + (grocery ? 'grove' : hospital ? 'pulse' : 'amber')} aria-hidden="true">
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
        {[46, 61, 76, 91].map(r => <circle key={r} cx="50" cy="50" r={r} opacity=".26" strokeWidth=".5" />)}
        <path d={path} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function ProjectLinks({ project }) {
  return [['Live demo', project.live_url], ['GitHub', project.github_url]].map(([title, href]) =>
    /^https?:\/\//i.test(href) && <a key={title} href={href} target="_blank" rel="noopener noreferrer"
      onClick={() => trackProjectClick(project.name)} aria-label={title + ' for ' + project.name}>
      {title}<Icon name="external" size={15} />
    </a>
  );
}

function ProjectCard({ project, onProject }) {
  const ref = use3DTilt();
  return (
    <article className="work-card" ref={ref}>
      <ProjectArt project={project} />
      <div className="work-copy">
        <span className="eyebrow">{categories[project.category] || project.category}
          {' · ' + statuses[projectStatus(project)]}</span>
        <h3><button aria-haspopup="dialog" onClick={() => onProject(project)}>
          {project.name}<Icon name="arrow" size={21} />
        </button></h3>
        <p>{project.description}</p>
        <div className="tags">{project.tags?.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
        <div className="work-actions">
          {project.is_featured && <button className="case-link" aria-haspopup="dialog"
            aria-label={'Case study for ' + project.name} onClick={() => onProject(project)}>Case study <Icon name="arrow" size={16} /></button>}
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}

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
              Tech &amp; Architecture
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

export default function Projects({ projects, status, retry, onProject }) {
  const [filters, setFilters] = useState(emptyFilters);
  const groups = availableFilters(projects);
  const filtered = filterProjects(projects, filters, groups);

  function clear() {
    setFilters(emptyFilters);
    document.getElementById('project-search')?.focus();
  }

  return (
    <section id="projects" aria-labelledby="work-title">
      <div className="container">
        <h2 id="work-title" className="sr-only">Projects</h2>
        <SelectedWork projects={projects} onProject={onProject} onAll={() => setFilters(emptyFilters)} />
        <div id="all-projects" tabIndex={-1}>
          <h3>All projects</h3>
          <ProjectFilterBar filters={filters} groups={groups} onChange={setFilters} />
        </div>
        {status === 'loading' && <p role="status" className="sr-only">Refreshing projects…</p>}
        {status === 'error' && <p className="work-notice" role="status">Showing saved projects. <button className="retry" onClick={retry}>Refresh list</button></p>}
        <p role="status" aria-atomic="true" className="sr-only">
          {filtered.length + (filtered.length === 1 ? ' project shown' : ' projects shown')}
        </p>
        <div id="project-results">
          {filtered.length > 0 ? (
            <div className="work-grid">
              {filtered.map(item => <ProjectCard key={item.id} project={item} onProject={onProject} />)}
            </div>
          ) : (
            <div className="project-empty">
              <h3>No matching projects</h3>
              <p>Try another name, technology or project status.</p>
              <button className="btn btn-outline" onClick={clear}>Clear filters</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
