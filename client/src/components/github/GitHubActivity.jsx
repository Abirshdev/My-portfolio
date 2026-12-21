import React from 'react';
import { getActivity, profileUrl } from './github';
import useGitHub from './useGitHub';
import Icon from '../Icon';
import './github.css';

const dateFormat = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' });

export default function GitHubActivity() {
  const result = useGitHub(getActivity);
  if (!result) return <p role="status">Loading recent public repositories…</p>;
  const { repos, total, stale, limited } = result;

  return (
    <div className="github-activity">
      <div className="gh-summary">
        {total != null && <strong>{total} public {total === 1 ? 'repository' : 'repositories'}</strong>}
        {stale && <span role="status">
          {limited ? 'GitHub request limit reached.' : 'Live activity is unavailable.'}
          {(repos || total != null) && ' Showing saved information where available.'}
        </span>}
        {!stale && <span>Sorted by last push · Cached for 15 minutes</span>}
      </div>
      {repos?.length ? (
        <ul className="repo-list">
          {repos.map(repo => (
            <li key={repo.slug}>
              <a href={'https://github.com/' + repo.slug} target="_blank" rel="noopener noreferrer">
                <div className="repo-name"><Icon name="code" />{repo.slug.split('/')[1]}<Icon name="external" /></div>
                {repo.pushed && <time dateTime={repo.pushed}>Last push · {dateFormat.format(new Date(repo.pushed))}</time>}
                <div className="repo-meta">
                  {repo.language && <strong>{repo.language}</strong>}
                  <span><Icon name="star" size={15} />{repo.stars} {repo.stars === 1 ? 'star' : 'stars'}</span>
                  <span><Icon name="branch" size={15} />{repo.forks} {repo.forks === 1 ? 'fork' : 'forks'}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="gh-fallback">
          {repos && <p>No public repositories to display.</p>}
          <a href={profileUrl + '?tab=repositories'} target="_blank" rel="noopener noreferrer">
            Browse repositories on GitHub <Icon name="external" />
          </a>
        </div>
      )}
    </div>
  );
}
