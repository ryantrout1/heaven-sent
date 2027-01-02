// A stand-in for the engine, for a preview of this site only (lib/booking/engine.mjs). It keeps nothing: a made-up
// booking lives in its own web address. The prices come from the Services page; the minutes are guesses where the page
// gives none, until the owner sets them in her portal.
import { BUSINESS } from '../business.mjs';
import { parseServices } from '../services-data.mjs';
import { addDays, dayIn, momentAt } from './clock.mjs';

const ZONE = 'America/Phoenix';
const MIN = 60000;
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const GUESS = { 'Nano Needling Facial': 75, 'Heavenly 90 Minute Facial': 90, 'Brow Lamination': 60, 'Brow Shaping': 20, 'Brow Tint': 15, 'Lash Lift': 60, 'Lash Tint': 20, 'Classic Extensions': 120, 'Classic Fill': 60, 'Hybrid Extensions': 135, 'Hybrid Fill': 75, 'Volume Extensions': 150, 'Volume Fill': 75, 'Lip Wax': 10, 'Underarm Wax': 15, 'Full Arm Wax': 30, 'Bikini Wax': 30, 'Brazilian Wax': 45, 'Full Face Rehab': 105 };
const ADDONS = { Dermaplaning: 15, 'LED Light Therapy': 15, 'High Frequency': 10, 'Coffee Eye Mask Ritual': 0 };

const fail = (error, status, code) => Object.assign(new Error(error), { status, code });

export function demoServices() {
  const out = [];
  for (const c of parseServices()) {
    for (const i of c.items) {
      // The bundle is three visits, so it is sold in person, not booked as one.
      if (i.name === 'Facial Bundle') continue;
      const addon = c.category.startsWith('Packages') && i.name in ADDONS;
      out.push({ id: `demo-${out.length}`, name: i.name, category: addon ? 'Facials' : c.category.replace(' & Add-Ons', ''), blurb: i.description, priceCents: Math.round(Number(i.price) * 100), minutes: addon ? ADDONS[i.name] : Number.parseInt(i.duration, 10) || GUESS[i.name] || 60, addon });
    }
  }
  return out;
}

const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** The same shape of answer the engine gives: inside the hours, with some times already gone. */
function openDays(length, from, count, now) {
  const today = dayIn(ZONE, now);
  const days = [];
  for (let n = 0; n < count; n++) {
    const day = addDays(from < today ? today : from, n);
    const weekday = WEEK[new Date(`${day}T00:00:00Z`).getUTCDay()];
    const h = (BUSINESS.openingHours || []).find((x) => x.dayOfWeek === weekday);
    if (!h) continue;
    const times = [];
    for (let m = minutes(h.opens); m + length <= minutes(h.closes); m += 15) {
      const at = momentAt(ZONE, day, m);
      const seed = Number(day.slice(-2));
      const taken = [[660 + (seed % 3) * 60, 90], [840 + (seed % 2) * 60, 75]];
      if (at.getTime() > now.getTime() + 120 * MIN && !taken.some(([s, l]) => m < s + l && m + length + 10 > s)) times.push(at.toISOString());
    }
    if (times.length) days.push({ day, times });
  }
  return days;
}

const pack = (v) => `demo.${Buffer.from(JSON.stringify(v)).toString('base64url')}`;
function unpack(token) {
  try { return JSON.parse(Buffer.from(String(token).slice(5), 'base64url').toString('utf8')); } catch { throw fail('That booking is not here.', 404); }
}

const shown = (v, token) => ({ token, firstName: v.f, serviceName: v.s, priceCents: v.p, startsAt: v.a, endsAt: new Date(Date.parse(v.a) + v.m * MIN).toISOString(), status: v.x ? 'cancelled' : 'booked', zone: ZONE, prep: 'Come with a clean face if you can, and skip retinol and exfoliating products for 3 days before.', canChange: !v.x && Date.parse(v.a) - Date.now() > 24 * 60 * MIN, cancelHours: 24 });

export async function demoCall(op, input, now = new Date()) {
  const services = demoServices();
  const pick = (id) => services.find((s) => s.id === id);
  if (op === 'services') return { services, zone: ZONE, cancelHours: 24, test: true, demo: true };
  if (op === 'times' || op === 'book') {
    const main = pick(input.serviceId);
    if (!main || main.addon) throw fail('Pick a service.', 400, 'invalid');
    const all = [main, ...(input.addOnIds || []).map(pick).filter((a) => a && a.addon && a.category === main.category)];
    const length = all.reduce((n, s) => n + s.minutes, 0);
    if (op === 'times') return { zone: ZONE, days: openDays(length, input.from || dayIn(ZONE, now), Math.min(input.days || 14, 35), now), last: addDays(dayIn(ZONE, now), 60) };
    const v = { f: String(input.person.firstName || '').trim().slice(0, 60) || 'there', s: all.map((s) => s.name).join(' + '), p: all.reduce((n, s) => n + s.priceCents, 0), m: length, a: new Date(input.startsAt).toISOString() };
    return { token: pack(v), startsAt: v.a, serviceName: v.s };
  }
  const v = unpack(input.token);
  if (op === 'visit') return shown(v, input.token);
  if (op === 'visitTimes') return { zone: ZONE, days: openDays(v.m, input.from || dayIn(ZONE, now), Math.min(input.days || 14, 35), now), last: addDays(dayIn(ZONE, now), 60) };
  if (op === 'move') { const next = { ...v, a: new Date(input.startsAt).toISOString() }; return shown(next, pack(next)); }
  if (op === 'cancel') { const next = { ...v, x: 1 }; return shown(next, pack(next)); }
  throw fail('Unknown op.', 400);
}
