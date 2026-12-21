import React, { useEffect, useRef, useState } from 'react';
import { trackContactSubmit } from '../../utils/analytics';
import { getApiUrl } from '../../utils/api';
import Icon from '../Icon';
import { contactFields, contactPayload, emailDraft, validate } from './validation';
import { useProfile } from '../../data/profile';

const empty = { name: '', email: '', subject: '', company: '', role: '', message: '' };

export default function ContactForm({ hiring, onHiring }) {
  const profile = useProfile();
  const [values, setValues] = useState(empty);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState(null);
  const pending = useRef(null);
  const fields = contactFields(hiring);
  const errors = validate(values, hiring);
  const busy = status?.type === 'pending';

  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  useEffect(() => {
    setTouched({});
    setStatus(previous => previous?.type === 'pending' ? previous : null);
  }, [hiring]);

  function touch(key) {
    setTouched(previous => ({ ...previous, [key]: true }));
  }

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    const invalid = Object.keys(errors);
    if (invalid.length) {
      setTouched(Object.fromEntries(invalid.map(key => [key, true])));
      setStatus({ type: 'error', message: 'Please check the highlighted fields.' });
      event.currentTarget.elements.namedItem(invalid[0]).focus();
      return;
    }

    const controller = new AbortController();
    const payload = contactPayload(values, hiring);
    pending.current = controller;
    const timer = setTimeout(() => controller.abort(), 20000);
    setStatus({ type: 'pending', message: 'Sending your message…' });
    try {
      const response = await fetch(getApiUrl('/api/messages'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Submission failed');
      const receipt = await response.json();
      if (receipt.success !== true) throw new Error('Missing receipt');
      if (!pending.current) return;
      setValues(empty);
      setTouched({});
      setStatus({ type: 'success', message: receipt.local
        ? 'Saved in the local development inbox only.' : 'Message received. Thank you for getting in touch!' });
      if (!receipt.local) {
        try { trackContactSubmit(); } catch { /* Analytics cannot change a confirmed receipt. */ }
      }
    } catch {
      if (pending.current) setStatus({
        type: 'error', message: 'Delivery could not be confirmed. Your draft is still here.',
        draft: emailDraft(profile.email, payload),
      });
    } finally {
      clearTimeout(timer);
      pending.current = null;
    }
  }

  function field(key) {
    const config = fields[key];
    const error = touched[key] && errors[key];
    const Control = key === 'message' ? 'textarea' : 'input';
    return (
      <div className="form-group">
        <label htmlFor={key}>{config.label}{config.optional && <span> (optional)</span>}</label>
        <Control id={key} name={key} rows={key === 'message' ? 5 : undefined}
          type={key === 'message' ? undefined : key === 'email' ? 'email' : 'text'}
          autoComplete={config.autoComplete} placeholder={config.placeholder}
          readOnly={busy} required={!config.optional} maxLength={config.max}
          aria-invalid={Boolean(error)} aria-describedby={error ? key + '-error' : undefined}
          value={values[key]} onBlur={() => touch(key)}
          onChange={event => {
            const value = event.target.value;
            setValues(previous => ({ ...previous, [key]: value }));
            touch(key);
            setStatus(null);
          }} />
        <div className="field-error" id={key + '-error'} aria-live="polite">{error}</div>
      </div>
    );
  }

  return (
    <div className="contact-form-wrap">
      <form className="contact-form" aria-label="Send a message" aria-busy={busy} onSubmit={submit} noValidate>
        <div role="group" className="switcher contact-mode" aria-label="Inquiry type">
          <button type="button" aria-pressed={!hiring} disabled={busy} onClick={() => onHiring(false)}>General</button>
          <button type="button" aria-pressed={hiring} disabled={busy} onClick={() => onHiring(true)}>Hiring / Role inquiry</button>
        </div>
        <div className="form-row">{field('name')}{field('email')}</div>
        {hiring ? <div className="form-row">{field('company')}{field('role')}</div> : field('subject')}
        {field('message')}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          <Icon name="send" />{busy ? 'Sending…' : hiring ? 'Send role inquiry' : 'Send message'}
        </button>
      </form>
      <div className={'form-status ' + (status?.type || '')} role="status" aria-atomic="true">
        {status?.message}
        {status?.draft && <a className="btn btn-outline" href={status.draft}><Icon name="mail" />Open draft in email</a>}
      </div>
    </div>
  );
}
