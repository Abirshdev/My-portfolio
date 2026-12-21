import React from 'react';
import { useProfile } from '../../data/profile';
import { resume } from '../../data/resume';
import Icon from '../Icon';
import Experience from '../Experience';
import DownloadCV from './DownloadCV';
import './resume.css';
import './print.css';

export default function Resume({ experiences, onHiring, onMatrix }) {
  const profile = useProfile();
  const facts = [
    ['Availability', resume.availability],
    ['Location', [profile.location, resume.workPreference].filter(Boolean).join(' · ')],
    ['Target roles', resume.roles.join(' · ') || profile.title],
    ['Core stack', resume.stack.join(' · ')],
  ];
  return (
    <section id="resume" aria-labelledby="resume-title">
      <div className="container">
        <div className="section-heading">
          <div><span className="eyebrow">03 / Resume</span>
            <h2 id="resume-title">{profile.name}</h2>
          </div>
          <div className="cv-actions">
            <DownloadCV className="btn btn-primary" />
            <button type="button" className="btn btn-outline" onClick={() => window.print()}>
              <Icon name="print" size={17} />Print / Save PDF
            </button>
            <button className="btn btn-outline" onClick={onHiring}>Discuss a role <Icon name="arrow" /></button>
          </div>
        </div>
        <p className="cv-print-summary">{profile.focus}</p>
        <dl className="cv-strip">
          {facts.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
        </dl>
        <div className="cv-links">
          <a href={profile.github_url}>GitHub <Icon name="external" size={16} /></a>
          <a href={profile.linkedin_url}>LinkedIn <Icon name="external" size={16} /></a>
          <a href={'mailto:' + profile.email}><Icon name="mail" size={16} />{profile.email}</a>
          <a className="cv-print-site" href={document.querySelector('link[rel="canonical"]')?.href || location.origin}>Portfolio</a>
          <button onClick={onMatrix}><Icon name="grid" size={16} />Skills matrix</button>
        </div>
        <Experience experiences={experiences} />
      </div>
    </section>
  );
}
