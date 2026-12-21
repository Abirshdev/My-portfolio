import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import PortfolioIntro from '../components/3d/PortfolioIntro';
import { shouldPlayIntro } from '../components/3d/introPlayback';
import About from '../components/About';
import Resume from '../components/resume/Resume';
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
import { emptyFilters } from '../data/projectFilters';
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

const allSections = [
  ['home', 'Home'], ['projects', 'Projects'], ['skills', 'Skills'], ['resume', 'Resume / CV'], ['about', 'About'],
  ['github', 'GitHub activity'], ['testimonials', 'Reviews'], ['blog', 'Blog'], ['contact', 'Contact'],
];

const standardSections = allSections.filter(([id]) => id !== 'testimonials');
const destinations = new Set([...allSections.map(([id]) => id), 'experience', 'all-projects']);

export default function PublicPortfolio() {
  const root = useRef(null);
  const { projects, status, retry } = useProjects();
  // A null filter set keeps the landing page on Selected Work.
  const [projectFilters, setProjectFilters] = useState(() =>
    location.hash === '#all-projects' ? emptyFilters : null);
  const showAllProjects = () => setProjectFilters(emptyFilters);
  const content = usePortfolioContent();
  const sections = content.reviews.length ? allSections : standardSections;
  const [hiring, setHiring] = useState(false);
  const reduced = useReducedMotion();
  const saveData = Boolean(navigator.connection?.saveData);
  const skipMotion = reduced || saveData;
  const [overlay, setOverlay] = useState(() => {
    if (shouldPlayIntro(location.hash, reduced, saveData)) return 'intro';
    return startsInTerminal(location.hash) ? 'terminal' : null;
  });
  // Only fetch the optional terminal for explicit visits and shortcuts.
  const [terminalLoaded, setTerminalLoaded] = useState(overlay != null);
  const finishIntro = useCallback(() => {
    setOverlay(current => current === 'intro' ? 'terminal' : current);
  }, []);
  const terminalOpen = overlay === 'terminal';
  const close = () => setOverlay(null);
  const openTerminal = () => {
    setTerminalLoaded(true);
    setOverlay('terminal');
  };
  const [view, setView] = useState('grid');
  useReveals(root);

  useEffect(() => initAnalytics(), []);

  useEffect(() => {
    const hash = location.hash.slice(1);
    if (!destinations.has(hash)) return;
    // On reload the browser can restore a pixel offset from another viewport
    // after React mounts. Honor the shared section link once layout settles.
    let frame;
    function alignSection() {
      frame = requestAnimationFrame(() => {
        if (location.hash === '#' + hash) {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
        }
      });
    }
    if (document.readyState === 'complete') alignSection();
    else window.addEventListener('pageshow', alignSection, { once: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pageshow', alignSection);
    };
  }, []);

  useEffect(() => {
    function followLink() {
      if (location.hash === '#all-projects') setProjectFilters(emptyFilters);
      if (location.hash === '#projects' || location.hash === '#home') setProjectFilters(null);
      if (shouldPlayIntro(location.hash, reduced, saveData)) {
        setTerminalLoaded(true);
        setOverlay('intro');
      } else if (startsInTerminal(location.hash)) openTerminal();
      else if (!location.hash || destinations.has(location.hash.slice(1))) close();
    }
    window.addEventListener('hashchange', followLink);
    return () => window.removeEventListener('hashchange', followLink);
  }, [reduced, saveData]);
  useEffect(() => {
    if (reduced) setView('grid');
    if (skipMotion) finishIntro();
  }, [reduced, skipMotion, finishIntro]);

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

  function jump(destination) {
    const id = destination === 'projects' ? 'all-projects' : destination;
    if (id === 'all-projects') showAllProjects();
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

  function discussRole() {
    setHiring(true);
    jump('contact');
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
        <Navbar sections={sections} onSearch={() => setOverlay('palette')}
          onProjects={showAllProjects} onTerminal={openTerminal} />
        <main id="main">
          <Hero onProjects={showAllProjects} />
          <Projects projects={projects} status={status} retry={retry} onProject={openProject}
            filters={projectFilters} onFilters={setProjectFilters} />
          <Skills projects={projects} onProject={openProject} view={view} onView={setView} />
          <Resume experiences={content.experiences} onHiring={discussRole} onMatrix={() => showSkills('grid')} />
          <About onHiring={discussRole} />
          <ActivitySection />
          {content.reviews.length > 0 && <Testimonials reviews={content.reviews} />}
          <Blog posts={content.posts} />
          <Contact hiring={hiring} onHiring={setHiring} />
        </main>
        <Footer />
        <ScrollTop />
        <button type="button" className="terminal-launcher" aria-label="Open portfolio terminal"
          title="Open terminal (`)" aria-keyshortcuts="` Control+` Control+~" aria-haspopup="dialog"
          onClick={openTerminal}>
          <Icon name="terminal" size={20} /><span>Terminal</span><kbd aria-hidden="true">`</kbd>
        </button>
        {overlay === 'intro' && !skipMotion && <PortfolioIntro onFinish={finishIntro} />}
        {overlay === 'palette' && <CommandPalette sections={[...sections, ['experience', 'Experience & education']]} projects={projects} view={view}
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
              onReplay={() => { if (!skipMotion) setOverlay('intro'); }}
              onClose={close} onOrbit={() => showSkills('orbit')} />
          </Suspense>
        )}
      </div>
    </ProfileProvider>
  );
}
