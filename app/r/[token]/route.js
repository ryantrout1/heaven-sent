// The review link in a text after a visit, on the studio's own address. A real one opens the engine's review page; a
// sample, like the ones the phone companies check, opens the studio's Google reviews.
import { BUSINESS } from '../../../lib/business.mjs';
import { SITE_URL } from '../../../lib/site.mjs';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const real = /^[A-Za-z0-9_-]{32}$/.test(params.token);
  return Response.redirect(real ? `https://engine.miloe.ai/c/r/${params.token}` : BUSINESS.reviewLink || `${SITE_URL}/`, 302);
}
