import React, { useEffect, useRef, useState } from 'react';
import Dialog from '../Dialog';
import Icon from '../Icon';
import { useTheme } from '../../context/ThemeContext';
import { useProfile } from '../../data/profile';
import { chapters as allChapters, complete, parseCommand, recall, suggestions, tourStep } from './commands';
import { Introduction, Output } from './TerminalContent';
import './terminal.css';

const prompt = 'abirsh@portfolio:~$';

export default function Terminal({ open, projects, content, onProject, onClose, onOrbit, onJump, onReplay }) {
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
  const intro = welcome && !entries.length;
  const step = entries.at(-1)?.result.step;
  const touring = step != null;
  const chapters = allChapters.filter(chapter => chapter.command !== 'reviews' || content.reviews.length);
  const lastStep = step === chapters.length - 1;
  const choices = suggestions(input, projects);
  const placeholder = intro ? 'Type tour, all or help…'
    : touring ? (lastStep ? 'Enter to finish' : 'Enter for next section') : 'Type a command or help…';

  useEffect(() => {
    const log = output.current;
    const last = log.querySelector('.cli-entry:last-child');
    log.scrollTop = last
      ? log.scrollTop + last.getBoundingClientRect().top - log.getBoundingClientRect().top - 18
      : 0;
  }, [entries]);

  useEffect(() => {
    shelf.current.scrollTop = 0;
  }, [input]);

  function update(text) {
    setInput(text);
    setHint('');
    position.current = history.current.length;
  }

  function focusPrompt() {
    if (window.matchMedia('(pointer: fine)').matches) field.current.focus({ preventScroll: true });
    else if (document.activeElement === document.body) output.current.focus({ preventScroll: true });
  }

  function choose(command) {
    if (command === 'open' || command === 'go') {
      update(command + ' ');
      field.current.focus({ preventScroll: true });
    } else run(command);
  }

  function run(raw) {
    const text = raw.trim() || (intro ? 'tour' : touring ? 'next' : 'help');
    const result = parseCommand(text, projects);
    history.current = [...history.current, text].slice(-80);
    update('');
    if (result.command === 'exit') return onClose();
    if (result.command === 'open') return onProject(result.project);
    if (result.command === 'skills --3d') return onOrbit();
    if (result.command === 'resume') return onJump('resume');
    if (result.id === 'testimonials' && !content.reviews.length) {
      result.command = 'reviews';
    }
    if (result.command === 'go') return onJump(result.id);
    if (result.command === 'clear' || result.command === 'intro') {
      setEntries([]);
      setWelcome(result.command === 'intro');
      if (result.command === 'intro') onReplay();
      focusPrompt();
      return;
    }
    if (result.command === 'theme') {
      result.theme = theme === 'dark' ? 'light' : 'dark';
      toggleTheme();
    }
    const move = result.command === 'next' || result.command === 'back';
    if (move || result.command === 'tour') {
      const next = tourStep(result.command, step, chapters);
      if (move && !touring) result.error = 'Type tour to start a guided visit.';
      else if (next == null) {
        setWelcome(true);
        setEntries([]);
        focusPrompt();
        return;
      } else {
        result.command = 'tour';
        result.step = next;
      }
    }
    const entry = { id: ++sequence.current, text, result };
    setEntries(previous => [...(touring && move ? previous.slice(0, -1) : previous), entry].slice(-25));
    focusPrompt();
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
    <Dialog open={open} label="Portfolio terminal" onClose={onClose} className="terminal"
      initialFocus={window.matchMedia('(pointer: coarse)').matches ? '.cli-log' : 'input'}>
      <header className="cli-bar">
        <Icon name="terminal" size={21} /><h2><span>Portfolio </span>terminal</h2>
        <button onClick={onClose}>Browse portfolio <Icon name="arrow" size={16} /></button>
      </header>
      <div ref={output} className="cli-log" role="log" aria-label="Terminal output" tabIndex={0}>
        {intro && <Introduction profile={profile} run={run} />}
        {entries.map(({ id, text, result }) => (
          <div className="cli-entry" key={id}>
            <div className="cli-echo"><span>{prompt}</span> {text}</div>
            <Output tour={chapters} result={result} projects={projects} profile={profile} content={content}
              onProject={onProject} run={choose} onJump={onJump} />
          </div>
        ))}
      </div>
      <form className="cli-input" onSubmit={event => { event.preventDefault(); run(input); }}>
        <label htmlFor="cli-command">{prompt}</label>
        <div className="cli-field">
          <input ref={field} id="cli-command" aria-label="Terminal command" aria-describedby="cli-tips"
            value={input} onChange={event => update(event.target.value)} onKeyDown={keyDown}
            spellCheck={false} autoCorrect="off" autoCapitalize="none" autoComplete="off"
            enterKeyHint="go" maxLength={240} placeholder={placeholder} />
          {!input && <i aria-hidden="true" />}
        </div>
        <button type="submit" aria-label="Run command">
          <Icon name="enter" size={18} />
        </button>
      </form>
      <div ref={shelf} className="cli-suggestions" role="group" aria-label="Command suggestions">
        {touring && !input ? <>
          <button onClick={() => run('back')}>← Back</button>
          <button className="cli-primary" onClick={() => run('next')}>
            {lastStep ? 'Finish' : 'Next · ' + chapters[step + 1].title + ' →'}
          </button>
          <button onClick={() => run('all')}>Show all</button>
        </> : <>
          {!input && !intro && <button onClick={() => run('intro')}>intro</button>}
          {choices.map(choice => <button key={choice} onClick={() => choose(choice)}>{choice}</button>)}
        </>}
      </div>
      <p id="cli-tips">↑ ↓ History · Tab Complete · Esc Browse</p>
      <span className="sr-only" role="status">{hint}</span>
    </Dialog>
  );
}
