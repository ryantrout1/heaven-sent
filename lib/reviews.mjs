// Customer reviews from content/reviews.json. The Miloe engine writes the business's newest Google
// reviews there each night (Nov 29, 2026): the words exactly as written, the reviewer's first name when
// Google shows one, the month, never filtered by stars. The section stays hidden until the file has at
// least one. Nothing is ever invented here: a review with no name shows as a Google review.
import fs from 'node:fs';
import path from 'node:path';

const MONTH = /^(\d{4})-(\d{2})$/;
const GOOGLE_LINK = /^https:\/\/(www\.google\.com\/maps\/search\/|search\.google\.com\/local\/writereview)\?[^\s"'<>]+$/;
const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

/** The month a review was written, like "Oct 2026"; null when the file has none. */
export function reviewMonth(month) {
  const m = MONTH.exec(str(month) ?? '');
  if (!m) return null;
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1)));
}

/** The reviews to show, at most six, from the engine's file (version 1); [] for anything else. */
export function parseReviews(file) {
  if (!file || typeof file !== 'object' || Array.isArray(file) || (file.version !== undefined && file.version !== 1)) return [];
  const list = Array.isArray(file.reviews) ? file.reviews : [];
  return list
    .filter((r) => r && str(r.text))
    .map((r) => ({
      text: r.text.trim(),
      author: str(r.author),
      rating: Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5 ? r.rating : null,
      month: MONTH.test(str(r.month) ?? '') ? r.month : null,
    }))
    .slice(0, 6);
}

/** The engine's link to every review on Google, only when it is a Google address. */
export function allReviewsLink(file) {
  const link = file && typeof file === 'object' ? str(file.allReviewsUrl) : null;
  return link && GOOGLE_LINK.test(link) ? link : null;
}

export function readReviewsFile(dir = process.cwd()) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, 'content', 'reviews.json'), 'utf8'));
  } catch {
    return null;
  }
}
