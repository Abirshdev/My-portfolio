import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../utils/api';
import { use3DTilt } from '../utils/use3DTilt';

const DEFAULT_EXPERIENCES = [
  {
    id: '1',
    title: 'Full Stack Lead Developer',
    company: 'Smart Hospital Queue Management (SHQMS)',
    period: '2024 - Present',
    location: 'Bahir Dar, Ethiopia',
    description: 'Architected and built a real-time healthcare queue management platform for Ethiopian regional hospitals. Developed live doctor and triage dashboards, automated SMS patient notifications, and queue routing reducing average wait times by 40%.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO']
  },
  {
    id: '2',
    title: 'Full Stack Software Engineer',
    company: 'Campus PC Monitoring System',
    period: '2023 - 2024',
    location: 'Bahir Dar University',
    description: 'Engineered student PC check-in/check-out security tracking system for university campus gates. Implemented barcode validation, role-based authorization for security officers, and real-time audit logging.',
    tags: ['MongoDB', 'Express', 'React', 'Node.js', 'Tailwind CSS']
  },
  {
    id: '3',
    title: 'MERN Stack & Mobile Web Specialist',
    company: 'Smart Grocery Solutions',
    period: '2023 - 2024',
    location: 'Freelance / Remote',
    description: 'Designed and deployed intelligent grocery shopping and inventory tracking application with instant budget calculations, offline cart persistence, and clean UI.',
    tags: ['React', 'Node.js', 'MongoDB', 'Vercel']
  }
];

function ExperienceItem({ exp, index }) {
  const tiltRef = use3DTilt(6);

  return (
    <div
      ref={tiltRef}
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

export default function Experience() {
  const [experiences, setExperiences] = useState(DEFAULT_EXPERIENCES);

  useEffect(() => {
    fetch(getApiUrl('/api/experience'))
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setExperiences(data);
      })
      .catch(() => {});
  }, []);

  return (
    <section id="experience" className="experience reveal visible" style={{ background: 'var(--bg-2)', padding: '5rem 0' }}>
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Career Path</span>
          <h2 className="section-title">Professional Experience</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '850px', margin: '0 auto' }}>
          {experiences.map((exp, i) => (
            <ExperienceItem key={exp.id || i} exp={exp} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
