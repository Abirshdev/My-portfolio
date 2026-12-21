import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useInView } from '../../utils/useMotion';
import Icon from '../Icon';

const GitHubActivity = lazy(() => import('./GitHubActivity'));
const ContributionCalendar = lazy(() => import('./ContributionCalendar'));

export default function ActivitySection() {
  const region = useRef(null);
  const near = useInView(region, '260px');
  const [load, setLoad] = useState(false);
  useEffect(() => { if (near) setLoad(true); }, [near]);

  return (
    <section id="github" ref={region} aria-labelledby="github-title">
      <div className="container">
        <div style={{ minHeight: '12rem' }}>
          {load && <Suspense fallback={<p role="status">Loading contributions…</p>}><ContributionCalendar /></Suspense>}
          <h2 id="github-title">GitHub activity</h2>
        </div>
        <div className="section-heading">
          <h3>Recent repositories</h3>
          <a className="btn btn-outline" href="https://github.com/Abirshdev" target="_blank" rel="noopener noreferrer">
            @Abirshdev <Icon name="external" />
          </a>
        </div>
        <div style={{ minHeight: '12rem' }}>
          {load && <Suspense fallback={<p role="status">Loading activity…</p>}><GitHubActivity /></Suspense>}
        </div>
      </div>
    </section>
  );
}
