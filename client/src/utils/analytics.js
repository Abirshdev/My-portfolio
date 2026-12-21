/**
 * analytics.js — Client Analytics for Abirham Demilew Portfolio
 * Logs sessions, pageviews, project clicks, section dwell time to /api/analytics
 * with localStorage fallback.
 */

import { getApiUrl } from './api';

const SESSION_KEY = 'pf_session_id';

export function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function initAnalytics() {
  const sessionId = getSessionId();
  // Log session
  fetch(getApiUrl('/api/analytics/session'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session_id: sessionId,
      referrer: document.referrer || 'direct',
      path: ['home']
    })
  }).catch(() => {});

  // Log initial pageview
  trackEvent('pageview', 'landing');

  // Track section dwell times using IntersectionObserver
  if ('IntersectionObserver' in window) {
    let activeSection = null;
    let sectionStart = Date.now();

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (activeSection && sectionStart) {
            const elapsed = Math.round((Date.now() - sectionStart) / 1000);
            if (elapsed > 1) {
              trackEvent('section_dwell', activeSection, elapsed);
            }
          }
          activeSection = entry.target.id;
          sectionStart = Date.now();
        }
      });
    }, { threshold: 0.25 });

    document.querySelectorAll('section[id]').forEach(sec => observer.observe(sec));
    return () => observer.disconnect();
  }
}

export function trackEvent(eventType, eventTarget = null, durationSeconds = 0) {
  const sessionId = getSessionId();
  fetch(getApiUrl('/api/analytics/event'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session_id: sessionId,
      event_type: eventType,
      event_target: eventTarget,
      duration_seconds: durationSeconds
    })
  }).catch(() => {});
}

export function trackProjectClick(projectId) {
  trackEvent('project_click', projectId);
}

export function trackContactSubmit() {
  trackEvent('contact_submit', 'contact_form');
}
