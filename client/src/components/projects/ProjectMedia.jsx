import React, { useState } from 'react';
import { trackProjectClick } from '../../utils/analytics';
import Icon from '../Icon';

export function ProjectArt({ project, preview }) {
  const [failed, setFailed] = useState(false);
  const source = preview?.image || project.image_url;
  if (source && !failed) {
    return <div className="project-art"><img alt={preview?.caption || project.name + ' preview'} loading="lazy" decoding="async"
      onError={() => setFailed(true)} src={source} width="1080" height={preview?.height ?? 615} /></div>;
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

export function ProjectLinks({ project }) {
  return [['Live demo', project.live_url], ['GitHub', project.github_url]].map(([title, href]) =>
    /^https?:\/\//i.test(href) && <a key={title} href={href} target="_blank" rel="noopener noreferrer"
      onClick={() => trackProjectClick(project.name)} aria-label={title + ' for ' + project.name}>
      <span>{title}</span><Icon name={title === 'GitHub' ? 'github' : 'external'} size={17} />
    </a>
  );
}
