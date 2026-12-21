import React, { useState } from 'react';
import Icon from '../Icon';
import { ProjectArt, ProjectLinks } from './ProjectMedia';
import { use3DTilt } from '../../utils/use3DTilt';
import { previewFor } from '../../data/projectPreviews';
import { projectStatus, statuses } from '../../data/projectFilters';
import './project-carousel.css';

function ProjectSlide({ project, position, direction, onProject }) {
  const tilt = use3DTilt(2.5);
  const action = project.is_featured ? 'Read case study' : 'View details';

  return (
    <div role="group" aria-roledescription="slide" aria-label={position} className="spotlight" ref={tilt}>
      <div className="spotlight-body" style={{ '--slide-x': direction * 20 + 'px' }}>
        <div className="spotlight-copy">
          <div key={project.name} className="slide-summary">
            <span className="eyebrow">01 / Portfolio · {statuses[projectStatus(project)]}</span>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
          </div>
          <div className="slide-actions">
            <button type="button" className="btn btn-primary" aria-haspopup="dialog" onClick={() => onProject(project)}
              aria-label={action + ' for ' + project.name}>{action} <Icon name="arrow" /></button>
            <div className="work-actions"><ProjectLinks project={project} /></div>
          </div>
        </div>
        <div className="preview-stage" key={project.name}>
          <div className="preview-browser">
            <div className="browser-strip" aria-hidden="true"><i /><i /><i /></div>
            <ProjectArt project={project} preview={previewFor(project)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectCarousel({ slides, showAll, hasFeatured, onProject, children }) {
  const [selected, setSelected] = useState(null);
  const [direction, setDirection] = useState(1);
  const index = Math.max(0, slides.findIndex(item => item.name === selected));
  const project = slides[index];

  function move(step) {
    const next = slides[index + step];
    if (!next) return;
    setDirection(step);
    setSelected(next.name);
  }

  function navigate(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    // A demo or repository link may disappear on the next slide.
    if (slides[index + step] && event.target.closest('.work-actions')) {
      event.currentTarget.querySelector('.slide-actions button')?.focus({ preventScroll: true });
    }
    move(step);
  }

  function arrow(step) {
    return <button type="button" className="work-arrow" aria-controls="project-results"
      aria-disabled={!slides[index + step]} aria-label={step < 0 ? 'Previous project' : 'Next project'}
      onClick={() => move(step)}>
      <Icon name="arrow" size={22} />
    </button>;
  }

  return (
    <div id="project-results" role="region" aria-roledescription="carousel"
      aria-labelledby="work-label" onKeyDown={navigate}>
      <div className="slide-nav">
        {arrow(-1)}
        <h2 id="work-label">{showAll ? 'All projects' : 'Selected work'}</h2>
        {arrow(1)}
      </div>
      <div className="slide-meta">
        <span role="status" aria-atomic="true">
          {project ? <><b>{index + 1}</b> / {slides.length}<span className="sr-only"> · {project.name}</span></> : '0 projects'}
        </span>
        {hasFeatured && (showAll
          ? <a href="#projects"><Icon name="arrow" size={16} /> Selected work</a>
          : <a href="#all-projects">All projects <Icon name="external" size={16} /></a>)}
      </div>
      {project ? <ProjectSlide project={project} position={index + 1 + ' of ' + slides.length}
        direction={direction} onProject={onProject} /> : children}
    </div>
  );
}
