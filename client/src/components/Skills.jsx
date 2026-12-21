import React, { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { skills, projectsForSkill } from '../data/skills';
import { useInView, useReducedMotion } from '../utils/useMotion';
import Icon from './Icon';
import { supportsWebGL } from '../utils/supportsWebGL';
import '../styles/skills.css';

const SkillsOrbit = lazy(() => import('./3d/SkillsOrbit'));
const categories = [...new Set(skills.map(item => item.category))];

class OrbitBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function SkillGrid({ bindings }) {
  return (
    <div className="skill-grid">
      <p className="matrix-note">Self-assessed proficiency · Select a tool to see related projects.</p>
      {categories.map(category => (
        <div key={category}>
          <h3>{category}</h3>
          <div>{skills.map((skill, i) => skill.category === category && (
            <button key={skill.name} {...bindings(i)}><span>{skill.name}</span>
              <span className="skill-score">{skill.rating != null ? skill.rating + '%' : 'Not rated'}</span>
            </button>
          ))}</div>
        </div>
      ))}
    </div>
  );
}

export default function Skills({ projects, onProject, view, onView }) {
  const region = useRef(null);
  const near = useInView(region, '260px');
  const visible = useInView(region);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState(null);
  const [focused, setFocused] = useState(null);
  const orbit = view === 'orbit';
  const active = preview ?? focused ?? selected;
  const skill = skills[active];
  const related = projectsForSkill(skill, projects);
  const fail = useCallback(() => {
    setFailed(true);
    setReady(false);
    setPreview(null);
    setFocused(null);
    onView('grid');
  }, [onView]);

  useEffect(() => {
    if (!orbit || !near || ready) return;
    if (!supportsWebGL(document.createElement('canvas'))) return fail();
    setFailed(false);
    setReady(true);
  }, [near, orbit, ready, fail]);

  useEffect(() => {
    setPreview(null);
    setFocused(null);
  }, [view]);

  function bindings(i) {
    return {
      type: 'button',
      'aria-pressed': selected === i,
      'aria-controls': 'skill-info',
      'data-highlight': active === i,
      onPointerEnter: event => { if (event.pointerType === 'mouse') setPreview(i); },
      onPointerLeave: () => setPreview(null),
      onFocus: () => setFocused(i),
      onBlur: () => setFocused(null),
      onClick: () => setSelected(i),
    };
  }

  return (
    <section id="skills" ref={region} aria-labelledby="skills-title">
      <div className="container">
        <div className="section-heading">
          <div><span className="eyebrow">02 / Toolkit</span><h2 id="skills-title">Skills &amp; proficiency matrix</h2></div>
          <div className="switcher" role="group" aria-label="Skills display">
            <button aria-pressed={!orbit} onClick={() => onView('grid')}><Icon name="grid" />2D Grid</button>
            <button aria-pressed={orbit} onClick={() => onView('orbit')}>
              <Icon name="orbit" />3D Orbit
            </button>
          </div>
        </div>
        {failed && !orbit && <p className="fallback-note" role="status">3D is unavailable here. All skills are available in the grid.</p>}
        <div className="skill-explorer">
          {orbit ? (
            <div className="orbit-wrap">
              <OrbitBoundary onFailure={fail}>
                <Suspense fallback={<p role="status">Loading the orbit…</p>}>
                  {ready && <SkillsOrbit active={active} bindings={bindings} reduced={reduced}
                    onFailure={fail} rotating={visible && !paused && !reduced && preview === null && focused === null} />}
                </Suspense>
              </OrbitBoundary>
              <div className="orbit-caption">
                <span>Drag to rotate · Select a skill</span>
                {!reduced && <button onClick={() => setPaused(value => !value)}>
                  <Icon name={paused ? 'play' : 'pause'} size={15} />{paused ? 'Resume' : 'Pause'}
                </button>}
              </div>
            </div>
          ) : <SkillGrid bindings={bindings} />}
          <aside id="skill-info" aria-label="Skill details" aria-live="polite" aria-atomic="true">
            <span className="eyebrow">{skill.category}</span>
            <h3>{skill.name}</h3>
            <div className="rating">Self-rating <strong>{skill.rating ? skill.rating + '%' : 'Not rated'}</strong></div>
            <div className="meter" aria-hidden="true">{skill.rating && <span style={{ width: skill.rating + '%' }} />}</div>
            <h4>Projects using {skill.name}</h4>
            {related.map(p => <button key={p.name} onClick={() => onProject(p)}>{p.name}<Icon name="external" /></button>)}
            {!related.length && <p>No projects tagged with this skill yet.</p>}
          </aside>
        </div>
      </div>
    </section>
  );
}
