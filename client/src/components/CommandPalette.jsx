import React, { useEffect, useRef, useState } from 'react';
import Dialog from './Dialog';
import Icon from './Icon';

export default function CommandPalette({ sections, projects, view, onClose, onProject, onView, onJump, onTerminal }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const list = useRef(null);
  const commands = [
    ...sections.map(([id, label]) => ({ label, group: 'Section', run: () => onJump(id) })),
    { label: 'Open portfolio terminal', group: 'CLI', run: onTerminal },
    { label: view === 'grid' ? 'Switch skills to 3D orbit' : 'Switch skills to 2D grid and proficiency matrix',
      group: 'View', run: () => onView(view === 'grid' ? 'orbit' : 'grid') },
    ...projects.map(project => ({ label: project.name, group: 'Project', run: () => onProject(project) })),
  ].filter(item => (item.label + ' ' + item.group).toLowerCase().includes(query.toLowerCase().trim()));
  const active = Math.min(index, commands.length - 1);

  useEffect(() => {
    list.current.children[active]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [active, query]);

  function handleKey(event) {
    if (!commands.length || event.nativeEvent.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      commands[active].run();
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      setIndex((active + (event.key === 'ArrowDown' ? 1 : -1) + commands.length) % commands.length);
    }
  }

  return (
    <Dialog label="Command palette" onClose={onClose} className="palette">
      <div className="command-search">
        <Icon name="search" size={20} />
        <input role="combobox" aria-label="Search commands" placeholder="Find a section or project…"
          aria-expanded="true" aria-controls="commands" aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? 'cmd-' + active : undefined}
          value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}
          onKeyDown={handleKey} />
      </div>
      <div ref={list} role="listbox" id="commands" aria-label="Commands">
        {commands.map((cmd, i) => (
          <div key={cmd.group + cmd.label} role="option" id={'cmd-' + i} aria-selected={i === active}
            onMouseMove={() => setIndex(i)} onClick={cmd.run}>
            <span>{cmd.label}</span><small>{cmd.group}</small>
          </div>
        ))}
      </div>
      {!commands.length && <p role="status">No matching commands.</p>}
      <div className="command-hint">↑ ↓ Navigate &nbsp; · &nbsp; Enter to select &nbsp; · &nbsp; Esc to close</div>
    </Dialog>
  );
}
