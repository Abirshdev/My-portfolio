import React, { Component, lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useProfile } from '../../data/profile';
import { supportsWebGL } from '../../utils/supportsWebGL';
import Dialog from '../Dialog';
import PortraitPhoto from '../PortraitPhoto';
import { durationMs, loadLimitMs } from './introPlayback';
import './portfolio-intro.css';

const IntroScene = lazy(() => import('./IntroScene'));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function PortfolioIntro({ onFinish }) {
  const profile = useProfile();
  const [first, ...family] = profile.name.split(/\s+/);
  const [phase, setPhase] = useState('checking');
  const [photo, setPhoto] = useState(null);
  const ready = useCallback(() => setPhase('playing'), []);

  useEffect(() => {
    if (phase === 'checking') {
      if (!supportsWebGL(document.createElement('canvas'))) return onFinish();
      setPhase('loading');
      return;
    }
    // Never hold up the terminal if the chunk stalls or the renderer fails.
    const timer = window.setTimeout(onFinish, phase === 'playing' ? durationMs : loadLimitMs);
    return () => window.clearTimeout(timer);
  }, [phase, onFinish]);

  return (
    <Dialog label="Portfolio introduction" className="portfolio-intro" onClose={onFinish}
      dismissText="Skip intro" initialFocus=".dismiss">
      <div className="intro-sequence" data-phase={phase} style={{ '--duration': durationMs + 'ms' }}>
        <div className="intro-stage">
          <PortraitPhoto name={profile.name} onError={onFinish}
            onLoad={({ currentTarget }) => setPhoto(currentTarget.currentSrc || currentTarget.src)} />
          {phase !== 'checking' && (
            <SceneBoundary onFailure={onFinish}>
              <Suspense fallback={null}>
                <IntroScene photo={photo} onReady={ready} onFailure={onFinish} />
              </Suspense>
            </SceneBoundary>
          )}
        </div>
        <div className="intro-signature">
          <h2>{first} <em>{family.join(' ')}</em></h2>
          <p>{profile.title}</p>
        </div>
      </div>
    </Dialog>
  );
}
