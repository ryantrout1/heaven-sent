// A booking as a calendar file, for an iPhone or Outlook.
import { headers } from 'next/headers';
import { askEngine } from '../../../lib/booking/engine.mjs';
import { calendarFile } from '../../../lib/booking/calendar.mjs';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  try {
    const visit = await askEngine('visit', { token: params.token }, { token: headers().get('x-vercel-oidc-token') });
    return new Response(calendarFile(visit, params.token), { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="heaven-sent-beauty.ics"', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  } catch {
    return new Response('That booking is not here.', { status: 404 });
  }
}
