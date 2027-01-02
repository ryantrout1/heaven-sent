// The booking pages' own door to the engine. The browser asks here, this site asks the engine (lib/booking/engine.mjs),
// so nothing about the engine is in the page. The words a client agrees to are written here, never taken from the browser.
import { askEngine } from '../../../lib/booking/engine.mjs';
import { OFFER_TEXTS, VISIT_TEXTS } from '../../../lib/booking/words.mjs';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const OPS = new Set(['times', 'book', 'visitTimes', 'move', 'cancel']);
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

// A person books once or twice; a script tries all day. Kept in memory, so it is a speed bump, and the engine's own daily
// cap is the wall.
const seen = new Map();
function tooMany(ip, now = Date.now()) {
  const recent = (seen.get(ip) || []).filter((t) => now - t < 3600000);
  recent.push(now);
  seen.set(ip, recent);
  if (seen.size > 5000) seen.clear();
  return recent.length > 12;
}

export async function POST(request) {
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) return json({ error: 'Please book on our website.' }, 403);
  const body = await request.json().catch(() => null);
  const op = body && body.op;
  const input = body && typeof body.input === 'object' && body.input ? body.input : {};
  if (!OPS.has(op)) return json({ error: 'That did not work. Reload the page.' }, 400);
  let ask = input;
  if (op === 'book') {
    // A box no person can see: only a script fills it.
    if (input.website) return json({ error: 'That did not work. Please call to book.' }, 400);
    if (tooMany((request.headers.get('x-forwarded-for') || '').split(',')[0])) return json({ error: 'That is a lot of bookings at once. Please call to book.' }, 429);
    const p = input.person || {};
    ask = { serviceId: input.serviceId, addOnIds: input.addOnIds, startsAt: input.startsAt, person: { firstName: p.firstName, lastName: p.lastName, phone: p.phone, email: p.email }, textWords: input.visitTexts === true ? VISIT_TEXTS : null, marketingWords: input.offerTexts === true ? OFFER_TEXTS : null };
  }
  try {
    return json(await askEngine(op, ask, { token: request.headers.get('x-vercel-oidc-token') }));
  } catch (err) {
    return json({ error: err.status ? err.message : 'Something went wrong. Please try again, or call.', code: err.code || null }, err.status || 500);
  }
}
