import { headers } from 'next/headers';
import BookFlow from '../../../components/booking/BookFlow';
import BookingPage from '../../../components/booking/BookingPage';
import { askEngine } from '../../../lib/booking/engine.mjs';
import { OFFER_TEXTS, TEXT_NOTE, VISIT_TEXTS } from '../../../lib/booking/words.mjs';
import { BUSINESS, hoursWords } from '../../../lib/business.mjs';
import { pageMetadata } from '../../../lib/page-meta.mjs';

export const metadata = pageMetadata('book');
export const dynamic = 'force-dynamic';

const GROUPS = { facials: 'Facials', lashes: 'Brows & Lashes', brows: 'Brows & Lashes', waxing: 'Waxing' };
const phone = { words: BUSINESS.phone, href: BUSINESS.phoneHref };

export default async function Book({ searchParams }) {
  const menu = await askEngine('services', {}, { token: headers().get('x-vercel-oidc-token') }).catch((err) => { console.error('booking menu:', err.status, err.code); return null; });
  if (!menu || !menu.services.some((s) => !s.addon)) {
    return (
      <BookingPage title="Book your visit" lead={<>Online booking is taking a short break. Please call <a href={phone.href}>{phone.words}</a> and we will find you a time.</>}>
        <p className="bk-note">{hoursWords()}.</p>
      </BookingPage>
    );
  }
  const one = (v) => (typeof v === 'string' ? v : '');
  return (
    <BookingPage title="Book your visit" test={menu.test === true}>
      <BookFlow services={menu.services} zone={menu.zone} phone={phone} words={{ visit: VISIT_TEXTS, offer: OFFER_TEXTS, note: TEXT_NOTE }} first={{ group: GROUPS[one(searchParams.for)] || '', service: one(searchParams.service) }} />
    </BookingPage>
  );
}
