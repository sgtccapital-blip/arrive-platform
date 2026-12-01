// =========================================================================
// HANGOUT PLATFORM — EVENT DATE HELPERS (shared by the app and the prerenderer)
// Event times in the data are Panama local time (UTC-5, no daylight saving):
//   eventDate: "2026-11-25T23:00:00"   time: "11:00 PM – 4:00 AM"
// =========================================================================

export const PANAMA_OFFSET = '-05:00';
const OFFSET_MS = 5 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
// When the data has no end time, assume a night out lasts this long.
const DEFAULT_DURATION_MS = 6 * HOUR_MS;

const hasOffset = (iso) => /Z$|[+-]\d{2}:\d{2}$/.test(iso);

export const eventStartMs = (event) => {
  if (!event?.eventDate) return null;
  const ms = new Date(hasOffset(event.eventDate) ? event.eventDate : `${event.eventDate}${PANAMA_OFFSET}`).getTime();
  return Number.isNaN(ms) ? null : ms;
};

// "11:00 PM" -> minutes after midnight
const parseClock = (text) => {
  if (/\b(MN|medianoche|midnight)\b/i.test(String(text || ''))) return 0;
  const m = String(text || '').match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (!m) return null;
  let hours = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') hours += 12;
  return hours * 60 + Number(m[2] || 0);
};

export const eventEndMs = (event) => {
  const start = eventStartMs(event);
  if (start === null) return null;
  const parts = String(event.time || '').split(/\s[–—-]\s|[–—]/);
  const endMinutes = parts.length > 1 ? parseClock(parts[parts.length - 1]) : null;
  if (endMinutes === null) return start + DEFAULT_DURATION_MS;
  const local = new Date(start - OFFSET_MS);
  const startMinutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  let end = start + (endMinutes - startMinutes) * 60 * 1000;
  if (end <= start) end += 24 * HOUR_MS; // ends after midnight
  return end;
};

// ISO string in Panama time, e.g. "2026-11-26T04:00:00-05:00"
export const toPanamaIso = (ms) =>
  ms === null ? undefined : new Date(ms - OFFSET_MS).toISOString().slice(0, 19) + PANAMA_OFFSET;

export const isPastEvent = (event, now = Date.now()) => {
  const end = eventEndMs(event);
  return end !== null && end < now;
};

export const upcomingOnly = (events, now = Date.now()) => (events || []).filter((e) => !isPastEvent(e, now));
