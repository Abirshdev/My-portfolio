import React from 'react';
import DownloadCV from './resume/DownloadCV';

export default function About({ onHiring }) {
  return (
    <section id="about" className="about reveal visible">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">About Me</span>
          <h2 className="section-title">Who I Am</h2>
        </div>

        <div className="about-content">
          <div className="about-image-wrap">
            <img
              src="/profile.jpg" srcSet="/portrait-480.webp 480w, /portrait-880.webp 880w" sizes="340px"
              alt="Abirham Demilew"
              className="about-img"
              loading="lazy"
              width="340"
              height="425"
            />
            <div className="about-img-badge">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
              <span>MERN Stack</span>
            </div>
          </div>

          <div className="about-text">
            <p>
              I'm a passionate <strong>Full Stack Developer</strong> based in Ethiopia with expertise in building modern, scalable web applications. I specialize in the MERN stack and love solving real-world problems through technology.
            </p>
            <p>
              My journey started with curiosity about how websites work, and it evolved into a deep passion for crafting seamless digital experiences — from sleek frontends to robust backends and smart system design.
            </p>

            <div className="about-highlights">
              <div className="highlight-item">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Clean, maintainable code</span>
              </div>
              <div className="highlight-item">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Performance-first approach</span>
              </div>
              <div className="highlight-item">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Real-world problem solver</span>
              </div>
              <div className="highlight-item">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Fast learner & team player</span>
              </div>
            </div>

            <div className="about-actions">
              <button onClick={onHiring} className="btn btn-primary">Discuss a role</button>
              <DownloadCV className="btn btn-outline" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
