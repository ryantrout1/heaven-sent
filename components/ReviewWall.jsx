import { allReviewsLink, parseReviews, readReviewsFile, reviewMonth } from '../lib/reviews.mjs';

// The review wall (lib/reviews.mjs): the newest Google reviews the Miloe engine writes each night.
// Hidden until there is at least one.
export default function ReviewWall() {
  const file = readReviewsFile();
  const reviews = parseReviews(file);
  if (!reviews.length) return null;
  const all = allReviewsLink(file);
  return (
    <div className="version v4">
      <section className="reviews-wall" aria-labelledby="reviews-h">
        <div className="reviews-wall-inner">
          <div className="eyebrow">From Google reviews</div>
          <h2 id="reviews-h">Kind <em>words</em>.</h2>
          <div className="reviews-list">
            {reviews.map((r) => (
              <figure className="review-card" key={`${r.author ?? 'google'}-${r.month ?? ''}-${r.text.slice(0, 24)}`}>
                {r.rating ? <div className="review-stars" aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}</div> : null}
                <blockquote>{r.text}</blockquote>
                <figcaption>{[r.author ?? 'Google review', reviewMonth(r.month)].filter(Boolean).join(', ')}</figcaption>
              </figure>
            ))}
          </div>
          {all ? (
            <p className="reviews-all">
              <a href={all} target="_blank" rel="noopener noreferrer">See all reviews on Google →</a>
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
