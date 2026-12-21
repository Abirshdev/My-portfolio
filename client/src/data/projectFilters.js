export const categories = { fullstack: 'Full Stack', frontend: 'Frontend', backend: 'Backend' };

export function availableFilters(projects) {
  const options = [
    { label: 'All', matches: () => true },
    { label: 'Featured', matches: p => p.is_featured },
    ...Object.entries(categories).map(([key, label]) => ({ label, matches: p => p.category === key })),
  ];
  const useful = filter => projects.some(filter.matches) && !projects.every(filter.matches);
  const filters = [options[0], ...options.slice(1).filter(useful)];

  // A collection with only one category is easier to explore by technology.
  if (new Set(projects.map(p => p.category)).size <= 1) {
    const tags = new Set(projects.flatMap(p => p.tags || []));
    const preferred = ['React', 'Vue.js', 'Node.js', 'Express.js'];
    const included = new Set();
    for (const label of new Set([...preferred, ...tags])) {
      const matches = project => project.tags?.includes(label);
      if (!useful({ matches }) || filters.some(filter => filter.label === label)) continue;
      const group = projects.map(p => Number(Boolean(matches(p)))).join('');
      if (included.has(group)) continue;
      filters.push({ label, matches });
      included.add(group);
      if (included.size === 4) break;
    }
  }
  return filters;
}
