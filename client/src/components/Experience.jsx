import React from 'react';

export default function Experience({ experiences }) {
  return (
    <section id="experience" aria-labelledby="experience-title">
      <h3 id="experience-title">Experience &amp; education</h3>
      <ol className="cv-timeline">
        {experiences.map(exp => (
          <li key={exp.id}>
            <div className="cv-date"><span>{exp.type}</span>{exp.period}</div>
            <div className="cv-entry">
              <h4>{exp.title}</h4>
              {exp.company && <p>{exp.company}</p>}
              <ul>{exp.bullets.map((bullet, index) => <li key={index}>{bullet}</li>)}</ul>
              {!!exp.tags?.length && <div className="tags">{exp.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}</div>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
