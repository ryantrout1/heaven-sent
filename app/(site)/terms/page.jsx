import BookingPage from '../../../components/booking/BookingPage';
import { TERMS, UPDATED } from '../../../lib/legal.mjs';
import { pageMetadata } from '../../../lib/page-meta.mjs';

export const metadata = pageMetadata('terms');

export default function Page() {
  return (
    <BookingPage title="Terms" lead={`Updated ${UPDATED}`}>
      <div className="bk-legal">
        {TERMS.map(([title, paragraphs]) => (
          <section key={title}>
            <h2>{title}</h2>
            {paragraphs.map((p) => <p key={p}>{p}</p>)}
          </section>
        ))}
      </div>
    </BookingPage>
  );
}
