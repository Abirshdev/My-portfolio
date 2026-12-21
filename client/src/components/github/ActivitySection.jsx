import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useInView } from '../../utils/useMotion';
import Icon from '../Icon';

const GitHubActivity = lazy(() => import('./GitHubActivity'));

export default function ActivitySection() {
  const region = useRef(null);
  const near = useInView(region, '260px');
  const [load, setLoad] = useState(false);
  useEffect(() => { if (near) setLoad(true); }, [near]);

  return (
    <section id="github" ref={region} aria-labelledby="github-title">
      <div className="container">
        <div className="section-heading">
          <div><span className="eyebrow">Public repositories</span><h2 id="github-title">GitHub activity</h2></div>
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
