import { useEffect, useState } from 'react';
import { getApiUrl } from './api';
import { projectStatus } from '../data/projectFilters';
import bundledProjects from '../data/projects.json';

// Replace only the original seed summaries superseded by the project READMEs.
// Edits made in the portfolio dashboard continue to take priority.
const legacySummaries = [
  'Real-time hospital queue system for Ethiopian healthcare.',
  'MERN stack app for managing PC entry/exit at Bahir Dar University.',
  'An intelligent grocery shopping app that helps users manage shopping lists,',
];
function projectSummary(row) {
  const source = bundledProjects.find(item => item.github_url && item.github_url === row.github_url);
  return source && legacySummaries.some(start => row.description?.startsWith(start))
    ? { ...row, description: source.description } : row;
}

export function useProjects() {
  const [data, setData] = useState({ projects: bundledProjects, status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort('timeout'), 20000);
    let current = true;
    setData({ projects: bundledProjects, status: 'loading' });
    fetch(getApiUrl('/api/projects'), { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Project request failed');
        return response.json();
      })
      .then(rows => {
        if (!Array.isArray(rows)) throw new Error('Invalid project response');
        const unique = new Map(rows.map(row => [row.name, { ...projectSummary(row), status: projectStatus(row) }]));
        if (current) setData({ projects: [...unique.values()], status: 'ready' });
      })
      .catch(() => {
        if (current) setData({ projects: bundledProjects, status: 'error' });
      })
      .finally(() => clearTimeout(timer));
    return () => {
      current = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt]);

  return { ...data, retry: () => setAttempt(value => value + 1) };
}
