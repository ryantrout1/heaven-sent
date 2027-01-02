// The Privacy Policy and Terms. The text messaging parts are what the phone companies check: who texts, what, how often,
// how to stop, and that mobile numbers are never shared for marketing. Keep them true to lib/booking/words.mjs.
import { BUSINESS, addressOneLine } from './business.mjs';
import { BUSINESS_NAME } from './site.mjs';

export const UPDATED = 'January 2, 2027';
const reach = `Call ${BUSINESS.phone}, or write to ${BUSINESS_NAME}, ${addressOneLine()}.`;

export const PRIVACY = [
  ['What we collect', [
    'When you book, we keep your name, mobile number, your email if you give it, what you booked and when. If you say yes to texts, we keep that yes, the words you agreed to and the date.',
    'We do not ask for health details on this website, and we do not take card details here. You pay at your visit.',
    'This website uses Google Analytics to count visits and see which pages people read. It does not tell us who you are.',
  ]],
  ['How we use it', [
    'To keep your booking, get ready for your visit, and reach you about it. If you agreed to them, to send you texts about your visits, and, only if you ticked that box too, about open times and specials.',
  ]],
  ['Text messages', [
    `If you tick the box when you book, ${BUSINESS_NAME} texts you about your visits: a confirmation, how to prepare, a reminder, a change, aftercare, and a request to review your visit. If you tick the second box, you also get a text now and then about open times and specials. Both boxes are optional and are never needed to book.`,
    'Message frequency varies with your visits. Message and data rates may apply. Reply STOP to any text to stop them all, or HELP for help.',
    'We do not sell, rent or share your mobile number, or your yes to texts, with third parties or affiliates for marketing or promotional purposes. Text messaging opt-in data and consent are never shared with any third party.',
  ]],
  ['Who helps us', [
    'A few companies run this for us: the one that hosts this website, the one that keeps our bookings and sends our messages, our calendar, and the phone companies that deliver texts. They may use your details only to do that work for us.',
    'We may also share details if the law requires it.',
  ]],
  ['Keeping and deleting it', [
    'We keep your booking history so we know what worked for you. Ask us to see it, fix it or delete it, and we will, apart from anything the law says we must keep.',
  ]],
  ['Children', ['Online booking is for adults. A parent or guardian should book for anyone under 18.']],
  ['Contact', [reach]],
];

export const TERMS = [
  ['Booking', [
    'Booking online holds your time with us. Prices on this website can change, and you pay the price shown when you booked. You pay at your visit.',
    'You can move or cancel a booking yourself from the link in your confirmation until the time shown on your booking page. After that, please call.',
  ]],
  ['Your visit', [
    'Tell us before your treatment about anything that could affect it, such as allergies, medicines or recent procedures. We may change or decline a treatment that is not right for you that day.',
    'Our treatments are for the look and feel of your skin. They are not medical care, and results vary from person to person.',
  ]],
  [`${BUSINESS_NAME} text messages`, [
    `Program: ${BUSINESS_NAME} visit texts and offers. By ticking a box when you book, you agree to get texts from ${BUSINESS_NAME} at the mobile number you gave. The first box is for your visits: confirmations, how to prepare, reminders, changes, aftercare and a request to review your visit. The second is for open times and specials.`,
    'You do not have to agree to texts to book or buy anything. Message frequency varies. Message and data rates may apply.',
    `To stop, reply STOP to any text. You get one more text to confirm, then no more. To start again, reply START. For help, reply HELP or call ${BUSINESS.phone}. Phone companies are not liable for delayed or undelivered messages.`,
    'How we look after your number is in our Privacy Policy.',
  ]],
  ['Contact', [reach]],
];
