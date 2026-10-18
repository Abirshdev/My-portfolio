import React, { useEffect } from 'react';
import ScrollProgress from '../components/ScrollProgress';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Experience from '../components/Experience';
import Projects from '../components/Projects';
import Skills from '../components/Skills';
import Testimonials from '../components/Testimonials';
import Blog from '../components/Blog';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import ScrollTop from '../components/ScrollTop';
import { initAnalytics } from '../utils/analytics';
import '../styles/portfolio.css';

export default function PublicPortfolio() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <div className="portfolio-wrapper">
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Testimonials />
        <Blog />
        <Contact />
      </main>
      <Footer />
      <ScrollTop />
    </div>
  );
}
