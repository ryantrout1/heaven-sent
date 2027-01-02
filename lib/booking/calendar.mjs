// Adding a booking to the client's own calendar. Pure.
import { addressOneLine } from '../business.mjs';
import { BUSINESS_NAME, SITE_URL } from '../site.mjs';

const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
/** A calendar file's lines may hold 75 bytes, and a longer one goes on after a space. */
const fold = (line) => line.match(/.{1,70}/gu).join('\r\n ');

export function calendarFile(visit, token) {
  const link = `${SITE_URL}/booked/${token}`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${BUSINESS_NAME}//Booking//EN`, 'BEGIN:VEVENT', `UID:${String(token).slice(0, 60)}@heavensentbeautyspa.com`, `DTSTAMP:${stamp(visit.startsAt)}`, `DTSTART:${stamp(visit.startsAt)}`, `DTEND:${stamp(visit.endsAt)}`, `SUMMARY:${esc(`${visit.serviceName} at ${BUSINESS_NAME}`)}`, `LOCATION:${esc(addressOneLine())}`, `DESCRIPTION:${esc(`Move or cancel: ${link}`)}`, 'END:VEVENT', 'END:VCALENDAR'];
  return `${lines.map(fold).join('\r\n')}\r\n`;
}

export function googleCalendarUrl(visit, token) {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `${visit.serviceName} at ${BUSINESS_NAME}`, dates: `${stamp(visit.startsAt)}/${stamp(visit.endsAt)}`, location: addressOneLine(), details: `Move or cancel: ${SITE_URL}/booked/${token}` });
  return `https://calendar.google.com/calendar/render?${q}`;
}
