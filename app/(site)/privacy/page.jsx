import BookingPage from '../../../components/booking/BookingPage';
import { PRIVACY, UPDATED } from '../../../lib/legal.mjs';
import { pageMetadata } from '../../../lib/page-meta.mjs';

export const metadata = pageMetadata('privacy');

export default function Page() {
  return (
    <BookingPage title="Privacy Policy" lead={`Updated ${UPDATED}`}>
      <div className="bk-legal">
        {PRIVACY.map(([title, paragraphs]) => (
          <section key={title}>
            <h2>{title}</h2>
            {paragraphs.map((p) => <p key={p}>{p}</p>)}
          </section>
        ))}
      </div>
    </BookingPage>
  );
}
