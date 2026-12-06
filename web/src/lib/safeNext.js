/**
 * `?next=` comes from the URL, so it is attacker-controlled. Without this an
 * attacker can send a buyer a sign-in link that bounces them to another site
 * straight after they authenticate, which is a convincing place to ask for a
 * password or a UPI PIN.
 *
 * Only a plain in-app path is allowed: one leading slash, no scheme, no host,
 * no backslash, no control characters.
 */
const BACKSLASH = String.fromCharCode(92);

export function safeNext(value, fallback = '/') {
  if (typeof value !== 'string' || value === '') return fallback;

  // Decode first, so %2F%2Fevil.com and %5Cevil.com cannot sneak through.
  let path = value;
  try { path = decodeURIComponent(value); } catch { return fallback; }

  if (path[0] !== '/') return fallback;                       // must stay in-app
  if (path[1] === '/' || path[1] === BACKSLASH) return fallback;  // //host and /\host
  if (path.includes(BACKSLASH)) return fallback;              // browsers read \ as a host separator
  // Control characters: a tab or newline inside a URL defeats normalisation.
  for (const ch of path) {
    const c = ch.charCodeAt(0);
    if (c < 0x20 || c === 0x7F) return fallback;
  }
  if (/^\/+[a-z][a-z0-9+.-]*:/i.test(path)) return fallback;  // /javascript: and friends

  return path;
}
