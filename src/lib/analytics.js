// =========================================================================
// HANGOUT PLATFORM — GOOGLE ANALYTICS 4 (gtag.js) + GOOGLE TAG MANAGER
// WITH CONSENT MODE v2
// No-op outside the production domain, so local/dev builds and previews
// never report. Never send personal data (names, phones, emails).
//
// GA4 is installed directly here (page views + business events). GTM is a
// container for extra marketing tags. Do NOT add a GA4 Configuration/Google
// tag for the same G- ID inside GTM, or every page view is counted twice.
// GTM triggers can use the dataLayer events pushed below: `virtual_page_view`
// and the business events (whatsapp_click, generate_lead, vip_booking_submit…).
// =========================================================================

// Public GA4 web-stream ID (e.g. "G-ABC123XYZ"). It is not a secret.
// VITE_GA_MEASUREMENT_ID (Vercel env var) overrides it.
const DEFAULT_MEASUREMENT_ID = 'G-NFL19T48RM';

export const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || DEFAULT_MEASUREMENT_ID).trim();

// Public Google Tag Manager container ID. VITE_GTM_ID overrides it.
const DEFAULT_GTM_ID = 'GTM-MZLMN9ZB';
export const GTM_ID = (import.meta.env.VITE_GTM_ID || DEFAULT_GTM_ID).trim();

// Only report from the real domain, never from localhost or *.vercel.app.
const PRODUCTION_HOSTS = ['hangoutpanama.com', 'www.hangoutpanama.com'];

// Visitors who never answer the cookie notice: analytics on (opt-out model),
// except where the law requires prior consent (EEA, UK, Switzerland).
const CONSENT_REGIONS_REQUIRING_OPT_IN = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV',
  'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'CH'
];

const CONSENT_KEY = 'hangout_analytics_consent'; // 'granted' | 'denied'

let started = false;

const enabled = () =>
  typeof window !== 'undefined' && Boolean(GA_ID || GTM_ID) && PRODUCTION_HOSTS.includes(window.location.hostname);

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
  if (GA_ID) gtag('config', GA_ID, { send_page_view: false });
  if (GTM_ID) window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const addScript = (src) => {
    const s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  };
  const load = () => {
    if (GA_ID) addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
    if (GTM_ID) addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`);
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
  if (started) {
    gtag('consent', 'update', consentState(granted));
    window.dataLayer.push({ event: 'consent_update', analytics_consent: granted ? 'granted' : 'denied' });
  }
}

export function trackPageView(path) {
  if (!started) return;
  const page = {
    page_location: window.location.origin + path + window.location.search,
    page_path: path,
    page_title: document.title,
    language: document.documentElement.lang || undefined
  };
  if (GA_ID) gtag('event', 'page_view', page);
  window.dataLayer.push({ event: 'virtual_page_view', ...page });
}

export function trackEvent(name, params = {}) {
  if (!started) return;
  const payload = { ...params, page_path: window.location.pathname };
  if (GA_ID) gtag('event', name, payload);
  // Plain object for GTM custom-event triggers (gtag.js ignores these).
  window.dataLayer.push({ event: name, ...payload });
}

// Every link or window.open to WhatsApp counts as a lead, wherever it lives.
export const isWhatsAppUrl = (url) => /^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(url || '');

export function trackWhatsApp(placement, extra = {}) {
  trackEvent('whatsapp_click', { placement, ...extra });
  trackEvent('generate_lead', { lead_source: 'whatsapp', placement, ...extra });
}
