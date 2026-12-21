import React, { useEffect, useRef, useState } from 'react';
import { useProfile } from '../data/profile';
import SocialLinks from './SocialLinks';
import Icon from './Icon';
import ContactForm from './contact/ContactForm';
import './contact/contact.css';

function CopyEmail({ email }) {
  const [toast, setToast] = useState('');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setToast('Email copied to clipboard.');
    } catch {
      setToast('Copy unavailable. Select the email address to copy it.');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 3200);
  }

  return <>
    <button type="button" className="copy-email" onClick={copy}><Icon name="copy" size={16} />Copy email</button>
    <span role="status" className={toast ? 'copy-toast' : 'sr-only'}>{toast}</span>
  </>;
}

export default function Contact({ hiring, onHiring }) {
  const profile = useProfile();
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Contact</span>
          <h2 id="contact-title">Get in touch</h2>
        </div>
        <div className="contact-layout">
          <div className="contact-info">
            <p className="contact-intro">Have a project in mind or an opportunity to discuss? Send a message or reach me directly.</p>
            <div className="contact-item">
              <div className="contact-icon"><Icon name="mail" /></div>
              <div>
                <strong>Email</strong>
                <a href={'mailto:' + profile.email}>{profile.email}</a>
                <CopyEmail email={profile.email} />
              </div>
            </div>
            <div className="contact-item">
              <div className="contact-icon"><Icon name="pin" /></div>
              <div><strong>Location</strong><span>{profile.location}</span></div>
            </div>
            <div className="contact-item">
              <div className="contact-icon"><Icon name="send" /></div>
              <div><strong>Telegram</strong><a href={profile.telegram_url}>{profile.telegram}</a></div>
            </div>
            <SocialLinks />
          </div>
          <ContactForm hiring={hiring} onHiring={onHiring} />
        </div>
      </div>
    </section>
  );
}
