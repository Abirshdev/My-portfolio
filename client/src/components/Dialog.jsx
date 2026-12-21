import React, { useLayoutEffect, useRef } from 'react';
import Icon from './Icon';

function containFocus(event) {
  if (event.key !== 'Tab' || event.defaultPrevented) return;
  const candidates = event.currentTarget.querySelectorAll(
    'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), [tabindex="0"]'
  );
  const stops = [...candidates].filter(item => item.tabIndex >= 0 && item.getClientRects().length);
  const first = stops[0];
  const last = stops.at(-1);
  if (event.shiftKey ? event.target === first : event.target === last) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }
}

export default function Dialog({ label, open = true, onClose, children, className, initialFocus = 'input', dismissText }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector(initialFocus)?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
    };
  }, [open, initialFocus]);

  return (
    <dialog ref={ref} className={className} aria-label={label} onKeyDown={containFocus}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === ref.current) onClose(); }}>
      <div className="dialog-inner">
        <button type="button" className="icon-btn dismiss" aria-label={dismissText || 'Close dialog'} onClick={onClose}>
          {dismissText}<Icon name={dismissText ? 'arrow' : 'close'} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
