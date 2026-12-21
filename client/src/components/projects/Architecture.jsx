import React from 'react';
import { getRepository, repoSlug } from '../github/github';
import useGitHub from '../github/useGitHub';
import { studyFor } from '../../data/caseStudies';
import './architecture.css';

function RepositoryStats({ slug }) {
  const result = useGitHub(getRepository, slug);
  if (!result) return <p role="status">Loading repository stats…</p>;
  const { data, stale, limited } = result;
  if (!data) return <p role="status">{limited ? 'GitHub request limit reached.' : 'Repository stats are unavailable.'}</p>;
  return (
    <div className="repo-stats">
      <h4>{stale ? 'Saved GitHub stats' : 'GitHub stats'}</h4>
      <dl>
        <div><dt>Stars</dt><dd>{data.stars}</dd></div>
        <div><dt>Forks</dt><dd>{data.forks}</dd></div>
        {data.language && <div><dt>Primary language</dt><dd>{data.language}</dd></div>}
      </dl>
    </div>
  );
}

export default function Architecture({ project }) {
  const slug = repoSlug(project.github_url);
  const note = studyFor(project);
  return (
    <div className="architecture">
      <h3>Architecture &amp; tech decisions</h3>
      {note && <>
        <ol aria-label="System flow" className="system-flow">
          {note.flow.map(step => <li key={step}>{step}</li>)}
        </ol>
        <h4>Design trade-offs</h4>
        <ul>{note.decisions.map(item => <li key={item}>{item}</li>)}</ul>
      </>}
      {!note && <p>{project.description}</p>}
      <h4>Technology stack</h4>
      <div className="tags">{project.tags?.map(tag => <span key={tag} className="tag">{tag}</span>)}</div>
      {slug && <RepositoryStats slug={slug} />}
    </div>
  );
}
