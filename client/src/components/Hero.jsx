import React from 'react';
import { useProfile } from '../data/profile';
import Icon from './Icon';
import StarField from './StarField';
import SocialLinks from './SocialLinks';
import '../styles/hero.css';

export function Portrait({ name }) {
  return (
    <div className="portrait">
      <svg className="orbital-art" viewBox="0 0 500 500" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth=".8">
          <circle cx="250" cy="250" r="219" opacity=".42" />
          <circle cx="250" cy="250" r="238" strokeDasharray="1 8" opacity=".72" />
          <circle cx="250" cy="250" r="193" opacity=".75" />
          <ellipse cx="250" cy="250" rx="287" ry="84" transform="rotate(-29 250 250)" opacity=".64" />
          <path d="M250 4v18m0 456v18M4 250h18m456 0h18" />
        </g>
        <g fill="currentColor">
          <circle cx="139" cy="61" r="4" /><circle cx="447" cy="346" r="3" />
          <circle cx="474" cy="82" r="5" /><circle cx="41" cy="315" r="5" />
          <path d="M397 45q0 26 23 26-23 0-23 26 0-26-23-26 23 0 23-26M99 378q0 19 18 19-18 0-18 19 0-19-18-19 18 0 18-19" />
        </g>
      </svg>
      <picture>
        <source type="image/webp" srcSet="/portrait-480.webp 480w, /portrait-880.webp 880w"
          sizes="(max-width: 720px) 55vw, 400px" />
        <img src="/profile.jpg" width="880" height="813" alt={name} fetchpriority="high" />
      </picture>
      <div className="availability"><span />Available for work</div>
    </div>
  );
}

export default function Hero() {
  const profile = useProfile();
  const [given, ...family] = profile.name.split(/\s+/);
  return (
    <section id="home" aria-labelledby="hero-title">
      <StarField />
      <div className="container hero-layout">
        <div className="intro">
          <span className="eyebrow"><i />{profile.title}</span>
          <h1 id="hero-title">{given}{family.length > 0 && <><br /><em>{family.join(' ')}</em></>}<span>.</span></h1>
          <p>{profile.focus}</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#projects">View projects <Icon name="arrow" /></a>
            <a className="btn btn-outline" href="/Abirsh CV.pdf" download="Abirsh_CV.pdf">Download CV <Icon name="download" /></a>
          </div>
        </div>
        <Portrait name={profile.name} />
        <div className="hero-foot">
          <SocialLinks />
          <span><Icon name="pin" size={16} />{profile.location}</span>
        </div>
      </div>
      <a className="scroll-cue" href="#projects" aria-label="Scroll to projects"><Icon name="down" size={19} /></a>
    </section>
  );
}
