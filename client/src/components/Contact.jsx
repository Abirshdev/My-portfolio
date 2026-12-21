import React from 'react';
import { useProfile } from '../data/profile';
import SocialLinks from './SocialLinks';
import Icon from './Icon';
import ContactForm from './contact/ContactForm';
import CopyEmail from './contact/CopyEmail';
import './contact/contact.css';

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
