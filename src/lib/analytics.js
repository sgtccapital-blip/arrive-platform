// =========================================================================
// HANGOUT PLATFORM — GOOGLE ANALYTICS 4 (gtag.js) WITH CONSENT MODE v2
// No-op until a Measurement ID is configured, so local/dev builds and
// previews never report. Never send personal data (names, phones, emails).
// =========================================================================

// Public GA4 web-stream ID (e.g. "G-ABC123XYZ"). It is not a secret.
// VITE_GA_MEASUREMENT_ID (Vercel env var) overrides it.
const DEFAULT_MEASUREMENT_ID = '';

export const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || DEFAULT_MEASUREMENT_ID).trim();

// Only report from the real site, never from localhost or Vercel previews.
const PRODUCTION_HOSTS = ['hangoutpanama.com', 'www.hangoutpanama.com', 'arrive-platform-sigma.vercel.app'];

// Visitors who never answer the cookie notice: analytics on (opt-out model),
// except where the law requires prior consent (EEA, UK, Switzerland).
const CONSENT_REGIONS_REQUIRING_OPT_IN = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV',
  'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'CH'
];

const CONSENT_KEY = 'hangout_analytics_consent'; // 'granted' | 'denied'

let started = false;

const enabled = () =>
  typeof window !== 'undefined' && Boolean(GA_ID) && PRODUCTION_HOSTS.includes(window.location.hostname);

function gtag() {
  window.dataLayer.push(arguments);
}

export const getStoredConsent = () => {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
};

const consentState = (granted) => ({
  analytics_storage: granted ? 'granted' : 'denied',
  // No advertising products are used.
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied'
});

export function initAnalytics() {
  if (started || !enabled()) return;
  started = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = gtag;

  const stored = getStoredConsent();
  if (stored) {
    gtag('consent', 'default', consentState(stored === 'granted'));
  } else {
    gtag('consent', 'default', { ...consentState(false), region: CONSENT_REGIONS_REQUIRING_OPT_IN });
    gtag('consent', 'default', consentState(true));
  }

  gtag('js', new Date());
  // Page views are sent manually on every SPA route change (trackPageView).
  gtag('config', GA_ID, { send_page_view: false });

  const load = () => {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(s);
  };
  // Keep the tag off the critical path: load after the page is interactive.
  if (document.readyState === 'complete') setTimeout(load, 0);
  else window.addEventListener('load', () => setTimeout(load, 0), { once: true });
}

export const analyticsEnabled = enabled;

export function setAnalyticsConsent(granted) {
  try {
    localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
  } catch {
    /* private mode: consent applies to this visit only */
  }
  if (started) gtag('consent', 'update', consentState(granted));
}

export function trackPageView(path) {
  if (!started) return;
  gtag('event', 'page_view', {
    page_location: window.location.origin + path + window.location.search,
    page_path: path,
    page_title: document.title,
    language: document.documentElement.lang || undefined
  });
}

export function trackEvent(name, params = {}) {
  if (!started) return;
  gtag('event', name, { ...params, page_path: window.location.pathname });
}

// Every link or window.open to WhatsApp counts as a lead, wherever it lives.
export const isWhatsAppUrl = (url) => /^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(url || '');

export function trackWhatsApp(placement, extra = {}) {
  trackEvent('whatsapp_click', { placement, ...extra });
  trackEvent('generate_lead', { lead_source: 'whatsapp', placement, ...extra });
}
