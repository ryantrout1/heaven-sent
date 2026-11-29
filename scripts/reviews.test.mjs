// The review wall's file, as the Miloe engine's own builder writes it (Nov 29, 2026): newest first,
// words as written, first name when Google shows one, never filtered by stars.
import test from 'node:test';
import assert from 'node:assert/strict';
import { allReviewsLink, parseReviews, reviewMonth } from '../lib/reviews.mjs';

const FILE = {
  version: 1,
  source: 'Google',
  allReviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Heaven%20Sent%20Beauty&query_place_id=ChIJ0abc_DEF-123456789',
  writeReviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJ0abc_DEF-123456789',
  reviews: [
    { rating: 5, text: 'Jayslyn is truly the best esthetician!', author: 'Maisy', month: '2026-10', source: 'Google' },
    { rating: 1, text: 'Waited an hour.', author: null, month: '2026-09', source: 'Google' },
  ],
};

test('reads the engine file: words as written, first name, month, any stars', () => {
  const list = parseReviews(FILE);
  assert.deepEqual(list[0], { text: 'Jayslyn is truly the best esthetician!', author: 'Maisy', rating: 5, month: '2026-10' });
  assert.equal(list[1].author, null);
  assert.equal(list[1].rating, 1);
});

test('shows nothing for a missing, broken or unknown file, and never invents a review', () => {
  assert.deepEqual(parseReviews(null), []);
  assert.deepEqual(parseReviews([]), []);
  assert.deepEqual(parseReviews({ version: 2, reviews: FILE.reviews }), []);
  assert.deepEqual(parseReviews({ version: 1, reviews: [{ author: 'Sam' }, { text: '   ' }] }), []);
});

test('shows at most six', () => {
  const many = { version: 1, reviews: Array.from({ length: 12 }, (_, n) => ({ text: `Review ${n}`, rating: 5 })) };
  assert.equal(parseReviews(many).length, 6);
});

test('links only to Google', () => {
  assert.equal(allReviewsLink(FILE), FILE.allReviewsUrl);
  assert.equal(allReviewsLink({ version: 1, allReviewsUrl: 'https://evil.example/x' }), null);
  assert.equal(allReviewsLink(null), null);
});

test('the month reads like Oct 2026', () => {
  assert.equal(reviewMonth('2026-10'), 'Oct 2026');
  assert.equal(reviewMonth('bad'), null);
});
