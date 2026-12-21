import React, { useEffect, useRef, useState } from 'react';
import Dialog from '../Dialog';
import Icon from '../Icon';
import { useTheme } from '../../context/ThemeContext';
import { useProfile } from '../../data/profile';
import { skills } from '../../data/skills';
import { complete, help, parseCommand, recall, suggestions } from './commands';
import './terminal.css';

const prompt = 'abirsh@portfolio:~$';
const examples = help.filter(([name]) => ['projects', 'skills --3d', 'contact'].includes(name));
const groups = [...new Set(skills.map(skill => skill.category))];
const groupedSkills = groups.map(group => [group, skills.filter(s => s.category === group).map(s => s.name).join(' · ')]);

function Pairs({ rows }) {
  return <dl className="cli-pairs">{rows.map(([key, value]) =>
    <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>;
}

function Output({ result, projects, profile, onProject }) {
  if (result.error) return <p className="cli-error">{result.error}</p>;
  switch (result.command) {
    case 'help': return <Pairs rows={help} />;
    case 'skills': return <Pairs rows={groupedSkills} />;
    case 'whoami': return <>
      <strong>{profile.name} · {profile.title} · {profile.location}</strong>
      <p>{profile.bio}</p><p>{profile.focus}</p>
    </>;
    case 'contact': return <div className="cli-links">
      <a href={'mailto:' + profile.email}>{profile.email}</a>
      {[['GitHub', profile.github_url], ['LinkedIn', profile.linkedin_url], ['Telegram', profile.telegram_url]].map(([label, url]) =>
        <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
    </div>;
    case 'projects': return projects.length ? projects.map(project =>
      <div key={project.name} className="cli-project">
        <button aria-haspopup="dialog" onClick={() => onProject(project)}>{project.name} ↗</button>
        <p>{project.description}</p><small>{project.tags?.join(' · ')}</small>
      </div>) : <p>No projects available.</p>;
    case 'theme': return <p>Switched to {result.theme} mode.</p>;
    case 'open': return <p>Opened {result.project.name}.</p>;
    case 'skills --3d': return <p>Opened the skills explorer.</p>;
    default: return null;
  }
}

export default function Terminal({ open, projects, onProject, onClose, onOrbit }) {
  const { theme, toggleTheme } = useTheme();
  const profile = useProfile();
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState([]);
  const [welcome, setWelcome] = useState(true);
  const [hint, setHint] = useState('');
  const field = useRef(null);
  const output = useRef(null);
  const shelf = useRef(null);
  const history = useRef([]);
  const position = useRef(0);
  const draft = useRef('');
  const sequence = useRef(0);
  const choices = suggestions(input, projects);

  useEffect(() => {
    if (!open) return;
    const log = output.current;
    const last = log.querySelector('.cli-entry:last-child');
    log.scrollTop = last
      ? log.scrollTop + last.getBoundingClientRect().top - log.getBoundingClientRect().top - 18
      : 0;
  }, [open, entries]);

  useEffect(() => {
    shelf.current.scrollTop = 0;
  }, [input]);

  function update(text) {
    setInput(text);
    setHint('');
    position.current = history.current.length;
  }

  function run(raw) {
    const text = raw.trim();
    if (!text) return;
    const result = parseCommand(text, projects);
    history.current = [...history.current, text].slice(-80);
    update('');
    if (result.command === 'exit') return onClose();
    if (result.command === 'clear') {
      setEntries([]);
      setWelcome(false);
    } else {
      if (result.command === 'theme') {
        result.theme = theme === 'dark' ? 'light' : 'dark';
        toggleTheme();
      }
      const entry = { id: ++sequence.current, text, result };
      setEntries(previous => [...previous, entry].slice(-40));
      if (result.command === 'open') return onProject(result.project);
      if (result.command === 'skills --3d') return onOrbit();
    }
    field.current.focus({ preventScroll: true });
  }

  function keyDown(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Tab' && !event.shiftKey) {
      const match = complete(input, projects);
      if (!match) return; // Leave Tab available for focus navigation.
      event.preventDefault();
      update(match);
      setHint('Completed ' + match);
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (position.current === history.current.length) draft.current = input;
      const record = recall(history.current, position.current, draft.current, event.key === 'ArrowUp' ? -1 : 1);
      position.current = record.index;
      setInput(record.text);
      setHint(record.text);
    }
  }

  return (
    <Dialog open={open} label="Portfolio terminal" onClose={onClose} className="terminal">
      <header className="cli-bar">
        <Icon name="terminal" size={20} /><h2>Portfolio terminal</h2><kbd>Esc</kbd>
      </header>
      <div ref={output} className="cli-log" role="log" aria-label="Terminal output" tabIndex={0}>
        {welcome && <div className="cli-welcome">
          <strong>{profile.name} <span>/</span> {profile.title}</strong>
          <p>Type <b>help</b> to explore, or <b>open</b> followed by a project name.</p>
          {!entries.length && <Pairs rows={examples} />}
        </div>}
        {entries.map(({ id, text, result }) => (
          <div className="cli-entry" key={id}>
            <div className="cli-echo"><span>{prompt}</span> {text}</div>
            <Output result={result} projects={projects} profile={profile} onProject={onProject} />
          </div>
        ))}
      </div>
      <form className="cli-input" onSubmit={event => { event.preventDefault(); run(input); }}>
        <label htmlFor="cli-command">{prompt}</label>
        <div className="cli-field">
          <input ref={field} id="cli-command" aria-label="Terminal command" aria-describedby="cli-tips"
            value={input} onChange={event => update(event.target.value)} onKeyDown={keyDown}
            spellCheck={false} autoCorrect="off" autoCapitalize="none" autoComplete="off"
            enterKeyHint="go" maxLength={240} />
          {!input && <i aria-hidden="true" />}
        </div>
        <button type="submit" aria-label="Run command"><Icon name="enter" size={18} /></button>
      </form>
      <div ref={shelf} className="cli-suggestions" role="group" aria-label="Command suggestions">
        {choices.map(choice => <button key={choice} onClick={() => {
          if (choice === 'open') { update('open '); field.current.focus(); }
          else run(choice);
        }}>{choice}</button>)}
      </div>
      <p id="cli-tips">↑ ↓ History · Tab Complete · Esc Close</p>
      <span className="sr-only" role="status">{hint}</span>
    </Dialog>
  );
}
