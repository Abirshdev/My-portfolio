import React from 'react';
import Icon from '../Icon';
import { statuses } from '../../data/projectFilters';
import './project-filters.css';

export default function ProjectFilterBar({ filters, groups, onChange }) {
  const set = change => onChange({ ...filters, ...change });
  return (
    <div role="search" aria-label="Find projects" className="project-filters">
      <div className="switcher" role="group" aria-label="Project status">
        {Object.entries({ all: 'All work', ...statuses }).map(([key, label]) =>
          <button key={key} type="button" aria-pressed={filters.status === key}
            aria-controls="project-results" onClick={() => set({ status: key })}>{label}</button>)}
      </div>
      {groups.length > 1 && (
        <select aria-label="Filter by category or technology" aria-controls="project-results"
          value={groups.some(g => g.label === filters.group) ? filters.group : 'All'}
          onChange={event => set({ group: event.target.value })}>
          {groups.map(({ label }) => <option key={label} value={label}>{label === 'All' ? 'All categories' : label}</option>)}
        </select>
      )}
      <label className="project-search">
        <Icon name="search" size={19} />
        <input id="project-search" type="search" autoComplete="off" aria-controls="project-results"
          aria-label="Search projects by name, description or technology" placeholder="Name or technology"
          value={filters.query} onChange={event => set({ query: event.target.value })} />
      </label>
    </div>
  );
}
