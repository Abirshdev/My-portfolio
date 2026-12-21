import React, { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import './contact.css';

export default function CopyEmail({ email }) {
  const [state, setState] = useState('idle');
  const fallback = useRef(null);
  useEffect(() => {
    if (state === 'manual') fallback.current?.select();
    if (state !== 'copied') return;
    const timer = setTimeout(() => setState('idle'), 3000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState('copied');
    } catch {
      setState('manual');
      fallback.current?.select();
    }
  }

  return (
    <div className="email-action">
      <button type="button" className="copy-email" onClick={copy}>
        <Icon name="copy" size={16} />Copy email
      </button>
      <span role="status" className={state === 'copied' ? 'copy-toast' : 'sr-only'}>
        {state === 'copied' && 'Email copied to clipboard.'}
        {state === 'manual' && 'Clipboard unavailable. Copy the selected email address.'}
      </span>
      {state === 'manual' && <input ref={fallback} readOnly aria-label="Email address to copy"
        onFocus={event => event.target.select()} value={email} />}
    </div>
  );
}
