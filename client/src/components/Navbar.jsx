import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useMedia } from '../utils/useMotion';
import Icon from './Icon';

export default function Navbar({ sections, onSearch, onProjects, onTerminal }) {
  const { theme, toggleTheme } = useTheme();
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);
  const compact = useMedia('(max-width: 980px)');
  const menu = useRef(null);
  useEffect(() => {
    const elements = sections.map(([id]) => document.getElementById(id));
    function update() {
      const current = elements.filter(el => el.getBoundingClientRect().top < 150).pop();
      setActive(current?.id || 'home');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [sections]);

  useEffect(() => { setOpen(false); }, [compact]);

  function close() {
    setOpen(false);
    menu.current?.focus();
  }
  const items = compact ? sections : sections.slice(0, 5);
  const dark = theme === 'dark';
  return (
    <header className="site-header" onKeyDown={e => { if (open && e.key === 'Escape') close(); }}
      onBlur={e => { if (open && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <nav className="container nav-inner" aria-label="Portfolio">
        <a className="wordmark" aria-label="Abirham Demilew home" href="#home" onClick={() => setOpen(false)}>
          <img src="/mark.svg" width="44" height="44" alt="" />
          <span>Abirham<span className="brand-dot">.</span></span>
        </a>
        <div className="nav-tools">
          <button type="button" className="icon-btn nav-terminal" aria-label="Open portfolio terminal"
            aria-haspopup="dialog" onClick={() => { setOpen(false); onTerminal(); }}>
            <Icon name="terminal" size={20} />
          </button>
          <button className="search-btn" aria-label="Open command palette" aria-keyshortcuts="Control+k Meta+k"
            title="Search portfolio" onClick={() => { setOpen(false); onSearch(); }}>
            <Icon name="search" size={16} /><kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
          <button className="icon-btn" aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' mode'} onClick={toggleTheme}>
            <Icon name={dark ? 'sun' : 'moon'} size={20} />
          </button>
          <a className="contact-link" href="#contact" onClick={() => setOpen(false)}>Let's talk <Icon name="external" /></a>
          {compact && <button ref={menu} aria-expanded={open} aria-controls="nav-items"
            className="icon-btn" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>}
        </div>
        {open && <div className="nav-shade" aria-hidden="true" onClick={close} />}
        <div id="nav-items" hidden={compact && !open}>
          {items.map(([id, label]) => (
            <a key={id} href={id === 'projects' ? '#all-projects' : '#' + id}
              aria-current={active === id ? 'location' : undefined}
              onClick={() => {
                if (id === 'projects') onProjects();
                setOpen(false);
              }}>{label}</a>
          ))}
        </div>
      </nav>
    </header>
  );
}
