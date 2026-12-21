import React from 'react';
import { getRepository, repoSlug } from '../github/github';
import useGitHub from '../github/useGitHub';
import './architecture.css';

// These are the project flows described in Projects and Experience.
// Match by repository, since Supabase and the offline list use different IDs.
const notes = {
  'abirshdev/shqms': {
    flow: ['Triage', 'Queue routing', 'Doctor dashboard'],
    decisions: [
      'Use Socket.IO to keep the queue and dashboard in sync as patients move through triage.',
      'Send queue notifications by SMS so patients can follow updates away from the dashboard.',
    ],
  },
  'abirshdev/campuspcsystem': {
    flow: ['Student registration', 'Barcode check', 'Entry or exit log'],
    decisions: [
      'Check registered devices by barcode at campus gates and limit actions by staff role.',
      'Record gate activity in real time to keep an audit trail of entries and exits.',
    ],
  },
  'abirshdev/smartgrocery': {
    flow: ['Shopping list', 'Item tracking', 'Budget total'],
    decisions: [
      'Keep the cart available offline so shoppers can continue tracking their list without a connection.',
      'Update budget calculations as the cart changes to show the running cost.',
    ],
  },
};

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
  const note = notes[slug?.toLowerCase()];
  return (
    <div className="architecture">
      {note && <>
        <ol aria-label="System flow" className="system-flow">
          {note.flow.map(step => <li key={step}>{step}</li>)}
        </ol>
        <h4>Engineering decisions</h4>
        <ul>{note.decisions.map(item => <li key={item}>{item}</li>)}</ul>
      </>}
      {!note && <p>{project.description}</p>}
      <h4>Technology stack</h4>
      <div className="tags">{project.tags?.map(tag => <span key={tag} className="tag">{tag}</span>)}</div>
      {slug && <RepositoryStats slug={slug} />}
    </div>
  );
}
