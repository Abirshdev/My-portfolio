import React, { useState, useEffect, useRef } from 'react';

const ROLES = [
  'Full Stack Developer',
  'MERN Stack Engineer',
  'UI/UX Enthusiast',
  'Problem Solver',
  'Open Source Contributor'
];

export default function Hero({ visitorCount = 0 }) {
  const [roleText, setRoleText] = useState('');
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const profileRef = useRef(null);

  // Typewriter effect
  useEffect(() => {
    const current = ROLES[roleIndex];
    let timeout;

    if (isDeleting) {
      if (charIndex > 0) {
        timeout = setTimeout(() => {
          setRoleText(current.slice(0, charIndex - 1));
          setCharIndex(c => c - 1);
        }, 60);
      } else {
        setIsDeleting(false);
        setRoleIndex(r => (r + 1) % ROLES.length);
        timeout = setTimeout(() => {}, 400);
      }
    } else {
      if (charIndex < current.length) {
        timeout = setTimeout(() => {
          setRoleText(current.slice(0, charIndex + 1));
          setCharIndex(c => c + 1);
        }, 100);
      } else {
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, 2000);
      }
    }

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, roleIndex]);

  // 3D Profile tilt
  useEffect(() => {
    const wrap = profileRef.current;
    if (!wrap) return;

    const handleMouseMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      wrap.style.transform = `perspective(600px) rotateX(${-dy * 12}deg) rotateY(${dx * 12}deg) scale(1.04)`;
    };

    const handleMouseLeave = () => {
      wrap.style.transform = '';
      wrap.style.transition = 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)';
      setTimeout(() => {
        if (wrap) wrap.style.transition = '';
      }, 600);
    };

    wrap.addEventListener('mousemove', handleMouseMove);
    wrap.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      wrap.removeEventListener('mousemove', handleMouseMove);
      wrap.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <section id="home" className="hero">
      <div className="hero-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      {/* 3D Rotating Tech Cube */}
      <div className="tech-cube-wrap" aria-hidden="true">
        <div className="tech-cube">
          <div className="cube-face front">JS</div>
          <div className="cube-face back">NODE</div>
          <div className="cube-face left">MONGO</div>
          <div className="cube-face right">EXPRESS</div>
          <div className="cube-face top">REACT</div>
          <div className="cube-face bottom">VUE</div>
        </div>
      </div>

      <div className="container">
        <div className="hero-content">
          <div className="profile-image-container" ref={profileRef}>
            <div className="profile-ring"></div>
            <img
              src="/profile.jpg"
              alt="Abirham Demilew"
              className="profile-image"
              width="220"
              height="220"
            />
            <div className="online-badge">
              <span className="online-dot"></span>
              Available for work
            </div>
          </div>

          <div className="hero-text">
            <span className="hero-greeting">Hello, I'm</span>
            <h1 className="hero-title">
              Abirham <span className="highlight">Demilew</span>
            </h1>

            <div className="hero-roles">
              <span className="role-text" id="roleText">{roleText}</span>
              <span className="cursor-blink">|</span>
            </div>

            <p className="hero-description">
              I build scalable web applications and bring ideas to life through clean code, intuitive design, and modern technologies.
            </p>

            <div className="hero-stats">
              <div className="stat">
                <span className="stat-num">5+</span>
                <span className="stat-label">Projects</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat">
                <span className="stat-num">{visitorCount > 0 ? visitorCount : '24+'}</span>
                <span className="stat-label">Visitors</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat">
                <span className="stat-num">3+</span>
                <span className="stat-label">Years Exp.</span>
              </div>
            </div>

            <div className="hero-buttons">
              <a
                href="#projects"
                className="btn btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                View My Work
              </a>
              <a
                href="#contact"
                className="btn btn-secondary"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                Get In Touch
              </a>
              <a href="/Abirsh CV.pdf" download="Abirsh_CV.pdf" className="btn btn-cv">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download CV
              </a>
            </div>
          </div>
        </div>
      </div>

      <a
        href="#about"
        className="scroll-down-arrow"
        aria-label="Scroll down"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </a>
    </section>
  );
}
