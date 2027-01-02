// Days and times by the studio's own clock, on the server and in the browser. Pure.
const pad = (n) => String(n).padStart(2, '0');

function parts(zone, at) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  return Object.fromEntries(f.formatToParts(at).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
}

export function dayIn(zone, at) {
  const p = parts(zone, at);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/** The moment a day's clock shows these minutes. */
export function momentAt(zone, day, minutes) {
  const wall = Date.parse(`${day}T00:00:00Z`) + minutes * 60000;
  const p = parts(zone, new Date(wall));
  return new Date(wall - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - wall));
}

export const timeWords = (zone, iso) => new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
export const dateWords = (zone, iso) => new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(iso));
/** A day on its own, as its three short parts for a date button. */
export function dayParts(day) {
  const at = new Date(`${day}T12:00:00Z`);
  const word = (o) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(at);
  return { weekday: word({ weekday: 'short' }), month: word({ month: 'short' }), date: word({ day: 'numeric' }), full: word({ weekday: 'long', month: 'long', day: 'numeric' }) };
}
export const hourOf = (zone, iso) => parts(zone, new Date(iso)).hour;
