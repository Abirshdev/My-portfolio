import React, { useEffect, useRef, useState } from 'react';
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
import '../styles/portfolio.css';

const sections = [
  ['home', 'Home'], ['projects', 'Projects'], ['skills', 'Skills'], ['about', 'About'],
  ['experience', 'Experience'], ['testimonials', 'Reviews'], ['blog', 'Blog'], ['contact', 'Contact'],
];

export default function PublicPortfolio() {
  const root = useRef(null);
  const { projects, status, retry } = useProjects();
  const [palette, setPalette] = useState(false);
  const [project, setProject] = useState(null);
  const reduced = useReducedMotion();
  const [view, setView] = useState(reduced ? 'grid' : 'orbit');
  useReveals(root);

  useEffect(() => {
    const hash = location.hash.slice(1);
    if (sections.some(([id]) => id === hash)) {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
    }
    return initAnalytics();
  }, []);
  useEffect(() => {
    if (reduced) setView('grid');
  }, [reduced]);

  useEffect(() => {
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.altKey) {
        event.preventDefault();
        if (event.repeat) return;
        setProject(null);
        setPalette(open => !open);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  function jump(id) {
    setPalette(false);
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
    setPalette(false);
    setProject(item);
    trackProjectClick(item.name);
  }

  return (
    <div className="portfolio-wrapper" ref={root}>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar sections={sections} onSearch={() => setPalette(true)} />
      <main id="main">
        <Hero />
        <Projects projects={projects} status={status} retry={retry} onProject={openProject} />
        <Skills projects={projects} onProject={openProject} view={view} onView={setView} />
        <About />
        <Experience />
        <Testimonials />
        <Blog />
        <Contact />
      </main>
      <Footer />
      <ScrollTop />
      {palette && <CommandPalette sections={sections} projects={projects} view={view}
        onClose={() => setPalette(false)} onProject={openProject} onJump={jump}
        onView={next => { setView(next); jump('skills'); }} />}
      {project && <ProjectDialog project={project} onClose={() => setProject(null)} />}
    </div>
  );
}
