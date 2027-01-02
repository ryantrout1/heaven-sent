import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { calendarFile, googleCalendarUrl } from '../lib/booking/calendar.mjs';
import { dayIn, momentAt, timeWords } from '../lib/booking/clock.mjs';
import { demoCall, demoServices } from '../lib/booking/demo.mjs';
import { askEngine, BookingError, ENGINE_DOOR } from '../lib/booking/engine.mjs';
import { OFFER_TEXTS, TEXT_NOTE, VISIT_TEXTS } from '../lib/booking/words.mjs';
import { applyFacts, BUSINESS } from '../lib/business.mjs';
import { PRIVACY, TERMS } from '../lib/legal.mjs';

const answers = (status, body) => async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
const LIVE = { VERCEL_ENV: 'production' };

test('the live site asks the engine, and never falls back to the preview stand-in', async () => {
  let sent;
  const fetchImpl = async (url, init) => { sent = { url, init }; return new Response('{"services":[]}'); };
  assert.deepEqual(await askEngine('services', {}, { token: 'T', env: LIVE, fetchImpl }), { services: [] });
  assert.equal(sent.url, ENGINE_DOOR);
  assert.equal(sent.init.headers.authorization, 'Bearer T');
  for (const fetch of [answers(404, '<html>'), answers(200, '<html>'), async () => { throw new Error('down'); }]) {
    await assert.rejects(askEngine('services', {}, { token: 'T', env: LIVE, fetchImpl: fetch }), BookingError);
  }
  await assert.rejects(askEngine('services', {}, { env: LIVE }), BookingError);
});

test("keeps the engine's own words and code for a refusal", async () => {
  await assert.rejects(askEngine('book', {}, { token: 'T', env: LIVE, fetchImpl: answers(409, { error: 'That time was just taken. Pick another one.', code: 'gone' }) }), (e) => e.code === 'gone' && e.status === 409);
});

test('a preview uses the stand-in only while the engine has no door', async () => {
  const env = { VERCEL_ENV: 'preview' };
  assert.equal((await askEngine('services', {}, { token: 'T', env, fetchImpl: answers(200, '<html>') })).demo, true);
  await assert.rejects(askEngine('visit', { token: 'x' }, { token: 'T', env, fetchImpl: answers(404, { error: 'That booking is not here.' }) }), BookingError);
});

test('the stand-in books, moves and cancels inside the studio hours, at the prices on the Services page', async () => {
  const now = new Date('2027-01-04T15:00:00Z');
  const services = demoServices();
  const facial = services.find((s) => s.name === 'Customized Facial');
  assert.equal(facial.priceCents, 9000);
  const led = services.find((s) => s.addon && s.name === 'LED Light Therapy');
  const { days } = await demoCall('times', { serviceId: facial.id, addOnIds: [led.id] }, now);
  assert.equal(days[0].day, '2027-01-05');
  assert.ok(days.every((d) => d.times.length));
  const { token } = await demoCall('book', { serviceId: facial.id, addOnIds: [led.id], startsAt: days[0].times[0], person: { firstName: 'Maria' } }, now);
  const visit = await demoCall('visit', { token });
  assert.equal(visit.serviceName, 'Customized Facial + LED Light Therapy');
  assert.equal(visit.priceCents, 10500);
  assert.equal((await demoCall('cancel', { token })).status, 'cancelled');
  await assert.rejects(demoCall('visit', { token: 'demo.!!' }));
});

test('times read by the studio clock', () => {
  assert.equal(momentAt('America/Phoenix', '2027-01-05', 600).toISOString(), '2027-01-05T17:00:00.000Z');
  assert.equal(dayIn('America/Phoenix', new Date('2027-01-05T05:00:00Z')), '2027-01-04');
  assert.equal(timeWords('America/Phoenix', '2027-01-05T17:00:00Z').replace(/\s/g, ' '), '10:00 AM');
});

test('the calendar file is whole, and no line is too long', () => {
  const visit = { serviceName: 'Facial, LED; extra', startsAt: '2027-01-05T17:00:00Z', endsAt: '2027-01-05T18:00:00Z' };
  const file = calendarFile(visit, 'a'.repeat(32));
  assert.match(file, /DTSTART:20270105T170000Z\r\n/);
  assert.match(file, /Facial\\, LED\\; extra/);
  assert.ok(file.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  assert.match(googleCalendarUrl(visit, 'x'), /dates=20270105T170000Z%2F20270105T180000Z/);
});

test('the two text boxes and the policies say what the phone companies check', () => {
  for (const w of [VISIT_TEXTS, OFFER_TEXTS]) for (const must of [BUSINESS.name, 'Message frequency varies', 'Message and data rates may apply', 'STOP', 'HELP']) assert.ok(w.includes(must), `${must}: ${w}`);
  assert.match(OFFER_TEXTS, /not a condition of purchase/);
  assert.match(TEXT_NOTE, /never sold or shared/);
  const privacy = JSON.stringify(PRIVACY);
  const terms = JSON.stringify(TERMS);
  assert.match(privacy, /do not sell, rent or share your mobile number/);
  for (const must of ['STOP', 'HELP', 'Message frequency varies', 'data rates']) { assert.ok(privacy.includes(must)); assert.ok(terms.includes(must)); }
  assert.ok(!/[–—]/.test(privacy + terms + VISIT_TEXTS + OFFER_TEXTS + TEXT_NOTE));
});

test('both text boxes start empty', () => {
  const flow = fs.readFileSync(new URL('../components/booking/BookFlow.jsx', import.meta.url), 'utf8');
  assert.match(flow, /visitTexts: false, offerTexts: false/);
});

test('every booking button opens our own page', () => {
  const sections = JSON.parse(fs.readFileSync(new URL('../lib/sections.json', import.meta.url), 'utf8'));
  for (const [name, html] of Object.entries(sections)) assert.ok(!applyFacts(html).includes('vagaro'), name);
  assert.match(applyFacts(sections.nav), /<a href="\/book" class="book">/);
});
