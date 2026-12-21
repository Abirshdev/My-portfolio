import { useEffect, useState } from 'react';
import { getApiUrl } from './api';
import bundledProjects from '../data/projects.json';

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
        const unique = new Map(rows.map(row => [row.name, row]));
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
