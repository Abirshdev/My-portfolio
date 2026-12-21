import React from 'react';

function ExperienceItem({ exp }) {

  return (
    <div
      className="exp-card"
      style={{
        background: 'var(--surface)',
        borderRadius: 'var(--radius)',
        padding: '1.75rem',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow)',
        position: 'relative',
        transition: 'all 0.3s ease',
        transformStyle: 'preserve-3d'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)' }}>
            {exp.title}
          </h3>
          <div style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '0.95rem', marginTop: '2px' }}>
            {exp.company}
          </div>
        </div>
        <span
          style={{
            padding: '0.25rem 0.85rem',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(212, 175, 55, 0.12)',
            color: 'var(--primary)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            fontSize: '0.8rem',
            fontWeight: '700'
          }}
        >
          {exp.period}
        </span>
      </div>

      <p style={{ color: 'var(--text-2)', fontSize: '0.92rem', lineHeight: '1.7', marginBottom: '1rem' }}>
        {exp.description}
      </p>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {(exp.tags || []).map((t, idx) => (
          <span key={idx} className="tag">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Experience({ experiences }) {
  return (
    <section id="experience" className="experience reveal visible" style={{ background: 'var(--bg-2)' }}>
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Career Path</span>
          <h2 className="section-title">Professional Experience</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '850px', margin: '0 auto' }}>
          {experiences.map((exp, i) => (
            <ExperienceItem key={exp.id || i} exp={exp} />
          ))}
        </div>
      </div>
    </section>
  );
}
