import React, { lazy, Suspense } from 'react';
import { skills } from '../../data/skills';
import { Portrait } from '../Hero';
import Icon from '../Icon';
import DownloadCV from '../resume/DownloadCV';
import { chapters, help, projectSlug } from './commands';
import { resume } from '../../data/resume';

const GitHubActivity = lazy(() => import('../github/GitHubActivity'));
const groups = [...new Set(skills.map(skill => skill.category))];
const groupedSkills = groups.map(group => [group, skills.filter(s => s.category === group).map(s => s.name).join(' · ')]);

export function Introduction({ profile, run }) {
  const [first, ...family] = profile.name.split(/\s+/);
  return (
    <div className="cli-welcome">
      <div className="cli-copy">
        <div className="cli-greeting"><span aria-hidden="true">›</span> Hi, I’m</div>
        <h3>{first} <em>{family.join(' ')}.</em></h3>
        <p className="cli-role">{[profile.title, profile.location, resume.workPreference].filter(Boolean).join(' · ')}</p>
        <p className="cli-focus">{profile.focus}</p>
      </div>
      <div className="cli-portrait" aria-hidden="true"><Portrait name={profile.name} /></div>
      <div className="cli-actions">
        <button onClick={() => run('tour')}><Icon name="play" size={16} />Start tour</button>
        <button onClick={() => run('resume')}>Resume <Icon name="arrow" size={16} /></button>
        <button onClick={() => run('all')}>Show all <Icon name="down" size={16} /></button>
      </div>
    </div>
  );
}

function SectionContent({ command, profile, projects, content, onProject, run }) {
  switch (command) {
    case 'whoami': return <>
      <strong>{profile.name} · {profile.title} · {profile.location}</strong>
      <p>{[resume.availability, resume.workPreference].filter(Boolean).join(' · ')}</p>
      <p>{profile.focus}</p><p>{profile.bio}</p>
    </>;
    case 'projects': return projects.length ? projects.map(project =>
      <div key={project.name} className="cli-project">
        <button aria-haspopup="dialog" onClick={() => onProject(project)}>{project.name} ↗</button>
        <p>{project.description}</p><small>{project.tags?.join(' · ')}</small>
        <code>open {projectSlug(project)}</code>
      </div>) : <p>No projects available.</p>;
    case 'skills': return <>
      <dl className="cli-pairs">{groupedSkills.map(([key, value]) =>
        <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      <button className="cli-link" onClick={() => run('skills --3d')}>Explore the 3D orbit →</button>
    </>;
    case 'experience': return content.experiences.map(exp =>
      <div key={exp.id} className="cli-item">
        <strong>{exp.title}</strong><small>{[exp.type, exp.company, exp.period].filter(Boolean).join(' · ')}</small>
        {exp.bullets.map(bullet => <p key={bullet}>{bullet}</p>)}
      </div>);
    case 'blog': return content.posts.map(post =>
      <div className="cli-item" key={post.id}>
        <strong>{post.title}</strong><small>{post.published_date} · {post.read_time}</small><p>{post.excerpt}</p>
      </div>);
    case 'reviews': return content.reviews.map(review =>
      <figure key={review.id} className="cli-item">
        <blockquote>“{review.content}”</blockquote>
        <figcaption>{review.author_name} · {review.author_role}</figcaption>
      </figure>);
    case 'github': return <Suspense fallback={<p role="status">Loading repositories…</p>}>
      <GitHubActivity />
    </Suspense>;
    case 'contact': return <div className="cli-links">
      <a href={'mailto:' + profile.email}>{profile.email}</a>
      {[['GitHub', profile.github_url], ['LinkedIn', profile.linkedin_url], ['Telegram', profile.telegram_url]].map(([label, url]) =>
        <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
      <DownloadCV />
    </div>;
    default: return null;
  }
}

function Chapter({ chapter, onJump, ...props }) {
  return (
    <div className="cli-chapter">
      <div className="cli-chapter-name">
        <h3>{chapter.title}</h3>
        <button onClick={() => onJump(chapter.id)} aria-label={'Go to ' + chapter.title + ' on the page'}>
          {chapter.id === 'contact' ? 'Message me' : 'View on page'} <Icon name="arrow" size={15} />
        </button>
      </div>
      <SectionContent {...props} command={chapter.command} />
    </div>
  );
}

export function Output({ result, tour, ...props }) {
  if (result.error) return <p className="cli-error">{result.error}</p>;
  switch (result.command) {
    case 'help': return <div className="cli-help">{help.map(([command, description]) =>
      <button key={command} onClick={() => props.run(command)}>
        <b>{command}</b><span>{description}</span>
      </button>)}</div>;
    case 'tour': return <>
      <div className="cli-progress">Tour · {result.step + 1} / {tour.length}</div>
      <Chapter chapter={tour[result.step]} {...props} />
    </>;
    case 'all': return tour.map(chapter => <Chapter key={chapter.id} chapter={chapter} {...props} />);
    case 'reviews':
      if (!props.content.reviews.length) return <p>No published reviews yet. Type projects to explore my work.</p>;
      return <Chapter chapter={chapters.find(item => item.command === 'reviews')} {...props} />;
    case 'theme': return <p>Switched to {result.theme} mode.</p>;
    default: {
      const chapter = chapters.find(item => item.command === result.command);
      return chapter ? <Chapter chapter={chapter} {...props} /> : null;
    }
  }
}
