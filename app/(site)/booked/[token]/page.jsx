import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import BookingPage from '../../../../components/booking/BookingPage';
import ManageVisit from '../../../../components/booking/ManageVisit';
import { askEngine } from '../../../../lib/booking/engine.mjs';
import { googleCalendarUrl } from '../../../../lib/booking/calendar.mjs';
import { dateWords, timeWords } from '../../../../lib/booking/clock.mjs';
import { BUSINESS, addressOneLine } from '../../../../lib/business.mjs';

export const metadata = { title: 'Your visit · Heaven Sent Beauty', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

// This address is the client's own key to their visit, so it is never sent to Google Analytics (components/SiteShell.jsx).
const NO_ANALYTICS = "window['ga-disable-G-P5JPW00M8K']=true";

export default async function Booked({ params, searchParams }) {
  const token = decodeURIComponent(params.token);
  let visit;
  try {
    visit = await askEngine('visit', { token }, { token: headers().get('x-vercel-oidc-token') });
  } catch (err) {
    if (err.status === 404) notFound();
    return <BookingPage title="Your visit" lead={<>We cannot show your visit right now. Please try again in a minute, or call <a href={BUSINESS.phoneHref}>{BUSINESS.phone}</a>.</>} />;
  }
  const done = visit.status !== 'booked';
  const title = visit.status === 'cancelled' ? 'Your visit is cancelled' : done ? 'Thank you for coming in' : searchParams.moved ? 'Your visit is moved' : searchParams.new ? `You're booked, ${visit.firstName}` : 'Your visit';
  const price = visit.priceCents === null ? null : `$${visit.priceCents % 100 ? (visit.priceCents / 100).toFixed(2) : visit.priceCents / 100}`;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${BUSINESS.name}, ${addressOneLine()}`)}`;
  return (
    <BookingPage title={title} test={token.startsWith('demo.') || process.env.VERCEL_ENV === 'preview'}>
      <script dangerouslySetInnerHTML={{ __html: NO_ANALYTICS }} />
      <dl className="bk-facts" data-off={visit.status === 'cancelled'}>
        <div><dt>When</dt><dd>{dateWords(visit.zone, visit.startsAt)}<br />{timeWords(visit.zone, visit.startsAt)} to {timeWords(visit.zone, visit.endsAt)}</dd></div>
        <div><dt>What</dt><dd>{visit.serviceName}{price ? <><br />{price}, paid at your visit</> : null}</dd></div>
        <div><dt>Where</dt><dd><a href={map} target="_blank" rel="noopener noreferrer">{addressOneLine()}</a></dd></div>
      </dl>
      {!done && visit.prep ? <div className="bk-prep"><h2>Before you come</h2><p>{visit.prep}</p></div> : null}
      {!done ? (
        <p className="bk-go-row">
          <a className="bk-go" href={googleCalendarUrl(visit, token)} target="_blank" rel="noopener noreferrer">Add to Google Calendar</a>
          <a className="bk-quiet" href={`/booked-calendar/${encodeURIComponent(token)}`}>Apple or Outlook</a>
        </p>
      ) : null}
      <ManageVisit token={token} visit={visit} phone={{ words: BUSINESS.phone, href: BUSINESS.phoneHref }} />
    </BookingPage>
  );
}
