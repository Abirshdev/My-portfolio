import React, { useState } from 'react';
import Icon from '../Icon';
import { previewFor } from '../../data/projectPreviews';
import { projectStatus, statuses } from '../../data/projectFilters';
import './selected-work.css';

export default function SelectedWork({ projects, onProject, onAll }) {
  const [selected, setSelected] = useState(null);
  const [direction, setDirection] = useState(1);
  const slides = projects.filter(project => project.is_featured);
  const index = Math.max(0, slides.findIndex(item => item.name === selected));
  const project = slides[index];
  if (!project) return null;
  const preview = previewFor(project);
  const image = preview?.image || project.image_url;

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
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function arrow(step) {
    return <button type="button" className="work-arrow" aria-controls="current-work"
      aria-disabled={!slides[index + step]} aria-label={step < 0 ? 'Previous project' : 'Next project'}
      onClick={() => move(step)}>
      <Icon name="arrow" size={22} />
    </button>;
  }

  return (
    <div className="selected-work" role="region" aria-roledescription="carousel"
      aria-labelledby="selected-label" onKeyDown={navigate}>
      <div className="slide-nav">
        {arrow(-1)}
        <span id="selected-label">Selected work</span>
        {arrow(1)}
      </div>
      <div className="slide-meta">
        <span role="status" aria-atomic="true">
          <b>{index + 1}</b> / {slides.length}<span className="sr-only"> · {project.name}</span>
        </span>
        <a href="#all-projects" onClick={onAll}>All projects <Icon name="external" size={16} /></a>
      </div>
      <div id="current-work" role="group" aria-roledescription="slide"
        aria-label={index + 1 + ' of ' + slides.length} className="spotlight">
        <div className="spotlight-body" style={{ '--slide-x': direction * 20 + 'px' }}>
          <div className="spotlight-copy">
            <div key={project.name} className="slide-summary">
              <span className="eyebrow">01 / Portfolio · {statuses[projectStatus(project)]}</span>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
            </div>
            <button className="btn btn-primary" aria-haspopup="dialog" onClick={() => onProject(project)}
              aria-label={'Read case study for ' + project.name}>Read case study <Icon name="arrow" /></button>
          </div>
          <div className="preview-stage" key={project.name}>
            {image ? <div className="preview-browser">
              <div aria-hidden="true"><i /><i /><i /></div>
              <img loading="lazy" decoding="async" src={image} alt={preview?.caption || project.name + ' preview'} />
            </div> : <Icon name="code" size={88} />}
          </div>
        </div>
      </div>
    </div>
  );
}
