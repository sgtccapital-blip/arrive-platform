import React, { useState } from 'react';
import { analyticsEnabled, getStoredConsent, setAnalyticsConsent, trackEvent } from '../lib/analytics';

// One-time analytics notice. Shown only where analytics actually runs and
// until the visitor chooses; the choice is remembered on this device.
export default function CookieNotice({ locale = 'es' }) {
  const [open, setOpen] = useState(() => analyticsEnabled() && !getStoredConsent());
  if (!open) return null;

  const isEs = locale === 'es';
  const choose = (granted) => {
    setAnalyticsConsent(granted);
    trackEvent('cookie_consent', { choice: granted ? 'accept' : 'reject' });
    setOpen(false);
  };

  return (
    <div className="cookie_notice" role="dialog" aria-live="polite" aria-label={isEs ? 'Aviso de cookies' : 'Cookie notice'}>
      <p className="cookie_notice_text">
        {isEs
          ? 'Usamos cookies analíticas de Google para entender cómo se usa HANGOUT y mejorarlo. No vendemos tus datos. '
          : 'We use Google analytics cookies to understand how HANGOUT is used and improve it. We never sell your data. '}
        <a href={`/${locale}/cookies/`}>{isEs ? 'Más información' : 'Learn more'}</a>
      </p>
      <div className="cookie_notice_actions">
        <button type="button" className="cookie_notice_btn ghost" onClick={() => choose(false)}>
          {isEs ? 'Rechazar' : 'Reject'}
        </button>
        <button type="button" className="cookie_notice_btn primary" onClick={() => choose(true)}>
          {isEs ? 'Aceptar' : 'Accept'}
        </button>
      </div>
    </div>
  );
}
