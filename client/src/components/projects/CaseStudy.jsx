import React from 'react';
import { studyFor } from '../../data/caseStudies';
import { repoSlug } from '../github/github';
import Icon from '../Icon';
import './case-study.css';

export default function CaseStudy({ project }) {
  const study = studyFor(project);
  if (!study) return <p>{project.description}</p>;
  return (
    <div className="case-study">
      <h3>Problem &amp; goal</h3>
      <p>{study.problem}</p>
      <h3>My role &amp; contributions</h3>
      <p><strong>{study.type}</strong> · {study.contribution}</p>
      <h3>Outcomes &amp; proof</h3>
      <p>{study.result}</p>
      <a className="source-proof" href={'https://github.com/' + repoSlug(project.github_url) + '/commit/' + study.commit}
        target="_blank" rel="noopener noreferrer">
        {study.proof} <code>{study.commit.slice(0, 7)}</code> <Icon name="external" size={15} />
      </a>
      <figure>
        <a href={study.image} target="_blank" rel="noopener noreferrer" aria-label={'Enlarge screenshot of ' + project.name}>
          <img width="1080" height={study.height} src={study.image} alt={study.caption} loading="lazy" decoding="async" />
        </a>
        <figcaption>{study.caption}</figcaption>
      </figure>
    </div>
  );
}
