// The site's way to its bookings. It holds no password: it asks the Miloe engine's bookings door and proves who it is
// with the sign-in token Vercel gives this site's own functions. The engine decides what is open, keeps the booking,
// puts it on the calendar and sends the texts. Server only.
import { demoCall } from './demo.mjs';

export const ENGINE_DOOR = 'https://engine.miloe.ai/api/site/bookings';

export class BookingError extends Error {
  constructor(message, status, code = null) { super(message); this.status = status; this.code = code; }
}

const isLive = (env) => env.VERCEL_ENV === 'production';

/**
 * One question to the engine. A preview of this site makes test bookings only, and while the engine has no door yet it
 * answers from lib/booking/demo.mjs, so the pages can be looked at. The live site never uses the demo.
 */
export async function askEngine(op, input = {}, { token = null, env = process.env, fetchImpl = fetch } = {}) {
  const bearer = token || env.VERCEL_OIDC_TOKEN;
  const live = isLive(env);
  if (!bearer && !live) return demoCall(op, input);
  if (!bearer) throw new BookingError('Online booking is not available right now.', 503, 'down');
  let res;
  try {
    res = await fetchImpl(ENGINE_DOOR, { method: 'POST', cache: 'no-store', headers: { authorization: `Bearer ${bearer}`, 'content-type': 'application/json' }, body: JSON.stringify({ op, input }), signal: AbortSignal.timeout(20000) });
  } catch {
    throw new BookingError('Online booking is not available right now.', 503, 'down');
  }
  const body = await res.json().catch(() => null);
  if (!live && (body === null || (res.status === 404 && !String(body.error || '').includes('booking')))) return demoCall(op, input);
  if (!res.ok || body === null) throw new BookingError(body && typeof body.error === 'string' ? body.error : 'Online booking is not available right now.', res.status, body && typeof body.code === 'string' ? body.code : null);
  return body;
}
