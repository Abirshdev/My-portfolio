import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Experience from '../components/Experience';
import Projects, { ProjectDialog } from '../components/Projects';
import Skills from '../components/Skills';
import Testimonials from '../components/Testimonials';
import Blog from '../components/Blog';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import ScrollTop from '../components/ScrollTop';
import CommandPalette from '../components/CommandPalette';
import { initAnalytics, trackProjectClick } from '../utils/analytics';
import { useProjects } from '../utils/useProjects';
import { useReducedMotion, useReveals } from '../utils/useMotion';
import { ProfileProvider } from '../data/profile';
import usePortfolioContent from '../utils/usePortfolioContent';
import { isTerminalShortcut, startsInTerminal } from '../components/terminal/commands';
import Icon from '../components/Icon';
import ActivitySection from '../components/github/ActivitySection';
import '../styles/portfolio.css';
import '../styles/terminal-launcher.css';

const Terminal = lazy(() => import('../components/terminal/Terminal').catch(() => ({
  // Keep the regular portfolio usable if a stale asset fails during a deployment.
  default: ({ open, onClose }) => open && (
    <div className="terminal-loading" role="alert">
      The terminal could not load.
      <button className="btn btn-primary" onClick={onClose}>Browse portfolio</button>
    </div>
  ),
})));

const sections = [
  ['home', 'Home'], ['projects', 'Projects'], ['skills', 'Skills'], ['about', 'About'],
  ['experience', 'Experience'], ['github', 'GitHub activity'], ['testimonials', 'Reviews'], ['blog', 'Blog'], ['contact', 'Contact'],
];

export default function PublicPortfolio() {
  const root = useRef(null);
  const { projects, status, retry } = useProjects();
  const content = usePortfolioContent();
  const [overlay, setOverlay] = useState(() => startsInTerminal(location.hash) ? 'terminal' : null);
  const [terminalLoaded, setTerminalLoaded] = useState(overlay === 'terminal');
  const terminalOpen = overlay === 'terminal';
  const close = () => setOverlay(null);
  const openTerminal = () => {
    setTerminalLoaded(true);
    setOverlay('terminal');
  };
  const reduced = useReducedMotion();
  const [view, setView] = useState(reduced ? 'grid' : 'orbit');
  useReveals(root);

  useEffect(() => {
    const hash = location.hash.slice(1);
    if (sections.some(([id]) => id === hash)) {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
    }
    function followLink() {
      if (startsInTerminal(location.hash)) openTerminal();
      else if (sections.some(([id]) => id === location.hash.slice(1))) close();
    }
    window.addEventListener('hashchange', followLink);
    const stop = initAnalytics();
    return () => {
      window.removeEventListener('hashchange', followLink);
      stop();
    };
  }, []);
  useEffect(() => {
    if (reduced) setView('grid');
  }, [reduced]);

  useEffect(() => {
    function shortcut(event) {
      if (event.defaultPrevented || event.isComposing) return;
      const palette = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.altKey;
      const terminal = isTerminalShortcut(event) || (terminalOpen && event.key === '`');
      if (!palette && !terminal) return;
      event.preventDefault();
      if (event.repeat) return;
      if (terminal) setTerminalLoaded(true);
      const next = terminal ? 'terminal' : 'palette';
      setOverlay(current => current === next ? null : next);
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [terminalOpen]);

  function jump(id) {
    close();
    requestAnimationFrame(() => {
      const section = document.getElementById(id);
      if (!section) return;
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
      history.replaceState(history.state, '', '#' + id);
    });
  }

  function openProject(item) {
    setOverlay({ project: item, fromTerminal: terminalOpen });
    trackProjectClick(item.name);
  }

  function showSkills(next) {
    setView(next);
    jump('skills');
  }

  return (
    <ProfileProvider>
      <div className="portfolio-wrapper" ref={root}>
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar sections={sections} onSearch={() => setOverlay('palette')} />
        <main id="main">
          <Hero />
          <Projects projects={projects} status={status} retry={retry} onProject={openProject} />
          <Skills projects={projects} onProject={openProject} view={view} onView={setView} />
          <About />
          <Experience experiences={content.experiences} />
          <ActivitySection />
          <Testimonials reviews={content.reviews} />
          <Blog posts={content.posts} />
          <Contact />
        </main>
        <Footer />
        <ScrollTop />
        <button type="button" className="terminal-launcher" aria-label="Open portfolio terminal"
          title="Open terminal (`)" aria-keyshortcuts="` Control+` Control+~" aria-haspopup="dialog"
          onClick={openTerminal}>
          <Icon name="terminal" size={20} /><span>Terminal</span><kbd aria-hidden="true">`</kbd>
        </button>
        {overlay === 'palette' && <CommandPalette sections={sections} projects={projects} view={view}
          onClose={close} onProject={openProject} onJump={jump} onTerminal={openTerminal} onView={showSkills} />}
        {overlay?.project && <ProjectDialog project={overlay.project} onClose={overlay.fromTerminal ? openTerminal : close} />}
        {terminalLoaded && (
          <Suspense fallback={terminalOpen && (
            <div className="terminal-loading">
              <span role="status">Opening terminal…</span>
              <button className="btn btn-primary" onClick={close}>Browse portfolio</button>
            </div>
          )}>
            <Terminal open={terminalOpen} content={content} onJump={jump} projects={projects} onProject={openProject}
              onClose={close} onOrbit={() => showSkills('orbit')} />
          </Suspense>
        )}
      </div>
    </ProfileProvider>
  );
}
