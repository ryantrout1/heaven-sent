'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { dateWords, timeWords } from '../../lib/booking/clock.mjs';
import TimePicker, { ask } from './TimePicker';

const money = (c) => (c === null || c === undefined ? '' : `$${c % 100 ? (c / 100).toFixed(2) : c / 100}`);
const length = (m) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m / 60} hr`);
const EMPTY = { firstName: '', lastName: '', phone: '', email: '', website: '', visitTexts: false, offerTexts: false };

/** Booking on one page: what, when, who. Each part closes to one line once it is answered, and opens again with Change. */
export default function BookFlow({ services, zone, words, first, phone }) {
  const main = useMemo(() => services.filter((s) => !s.addon), [services]);
  const groups = useMemo(() => [...new Set(main.map((s) => s.category))], [main]);
  const [group, setGroup] = useState(groups.includes(first.group) ? first.group : groups[0]);
  const [id, setId] = useState(main.find((s) => s.name === first.service)?.id || null);
  const [extras, setExtras] = useState([]);
  const [time, setTime] = useState(null);
  const [step, setStep] = useState(id ? 2 : 1);
  const [who, setWho] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const heads = useRef({});
  const moved = useRef(false);

  const service = main.find((s) => s.id === id) || null;
  const addons = service ? services.filter((s) => s.addon && s.category === service.category) : [];
  const picked = addons.filter((a) => extras.includes(a.id));
  const total = service && [service, ...picked].reduce((n, s) => (n === null || s.priceCents === null ? null : n + s.priceCents), 0);
  const minutes = service && [service, ...picked].reduce((n, s) => n + s.minutes, 0);

  // Moving on takes the page and the keyboard to the next part.
  useEffect(() => {
    if (!moved.current) return;
    const h = heads.current[step];
    if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }, [step]);
  const go = (n) => { moved.current = true; setError(null); setStep(n); };
  const head = (n, words_) => <h2 ref={(el) => { heads.current[n] = el; }} tabIndex={-1}><span className="bk-n">{n}</span>{words_}</h2>;

  async function book(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { firstName, lastName, phone: cell, email, website, visitTexts, offerTexts } = who;
      const out = await ask('book', { serviceId: id, addOnIds: extras, startsAt: time, person: { firstName, lastName, phone: cell, email }, website, visitTexts, offerTexts });
      if (typeof window.gtag === 'function') window.gtag('event', 'booking_made', { service: service.name, value: total === null ? undefined : total / 100, currency: 'USD' });
      window.location.assign(`/booked/${out.token}?new=1`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      if (err.code === 'gone') { setTime(null); setReload((n) => n + 1); moved.current = true; setStep(2); }
    }
  }
  const field = (name, label, props) => (
    <label className="bk-field">
      <span>{label}</span>
      <input name={name} value={who[name]} onChange={(e) => setWho({ ...who, [name]: e.target.value })} {...props} />
    </label>
  );

  return (
    <div className="bk">
      <section className="bk-part-box" data-open={step === 1}>
        {head(1, 'What would you like?')}
        {step !== 1 && service ? (
          <div className="bk-sum">
            <p><strong>{[service, ...picked].map((s) => s.name).join(' + ')}</strong><br />{length(minutes)}{total === null ? '' : `, ${money(total)}`}</p>
            <button type="button" className="bk-change" onClick={() => go(1)}>Change</button>
          </div>
        ) : (
          <>
            <div className="bk-groups" role="group" aria-label="Kind of service">
              {groups.map((g) => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>)}
            </div>
            <ul className="bk-list">
              {main.filter((s) => s.category === group).map((s) => (
                <li key={s.id}>
                  <button type="button" className="bk-service" aria-pressed={s.id === id} onClick={() => { setId(s.id); setExtras([]); setTime(null); if (!services.some((x) => x.addon && x.category === s.category)) go(2); }}>
                    <span className="bk-service-name">{s.name}</span>
                    <span className="bk-service-price">{money(s.priceCents)}</span>
                    <span className="bk-service-what">{s.blurb}</span>
                    <span className="bk-service-time">{length(s.minutes)}</span>
                  </button>
                  {s.id === id && addons.length ? (
                    <div className="bk-extras">
                      <p>Add something to it</p>
                      {addons.map((a) => (
                        <label key={a.id} className="bk-check">
                          <input type="checkbox" checked={extras.includes(a.id)} onChange={(e) => { setTime(null); setExtras(e.target.checked ? [...extras, a.id] : extras.filter((x) => x !== a.id)); }} />
                          <span>{a.name}, {money(a.priceCents)}{a.minutes ? ` and ${a.minutes} min` : ''}</span>
                        </label>
                      ))}
                      <button type="button" className="bk-go" onClick={() => go(2)}>Pick a time</button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="bk-part-box" data-open={step === 2}>
        {head(2, 'When?')}
        {step === 2 && service ? (
          <>
            {error ? <p className="bk-error" role="alert">{error}</p> : null}
            <TimePicker op="times" question={{ serviceId: id, addOnIds: extras }} value={time} reload={reload} onPick={(t) => { setTime(t); if (t) go(3); }} />
          </>
        ) : time ? (
          <div className="bk-sum">
            <p><strong>{dateWords(zone, time)}</strong><br />{timeWords(zone, time)}</p>
            <button type="button" className="bk-change" onClick={() => go(2)}>Change</button>
          </div>
        ) : null}
      </section>

      <section className="bk-part-box" data-open={step === 3}>
        {head(3, 'Who is coming?')}
        {step === 3 && time ? (
          <form onSubmit={book}>
            <div className="bk-two">
              {field('firstName', 'First name', { required: true, autoComplete: 'given-name', maxLength: 60 })}
              {field('lastName', 'Last name', { autoComplete: 'family-name', maxLength: 60 })}
              {field('phone', 'Mobile number', { required: true, type: 'tel', autoComplete: 'tel', maxLength: 20 })}
              {field('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 200 })}
            </div>
            <div className="bk-hide" aria-hidden="true">{field('website', 'Leave this empty', { tabIndex: -1, autoComplete: 'off' })}</div>
            <fieldset className="bk-texts" id="texts">
              <legend>Texts, if you want them</legend>
              <label className="bk-check">
                <input type="checkbox" name="visitTexts" checked={who.visitTexts} onChange={(e) => setWho({ ...who, visitTexts: e.target.checked })} />
                <span>{words.visit}</span>
              </label>
              <label className="bk-check">
                <input type="checkbox" name="offerTexts" checked={who.offerTexts} onChange={(e) => setWho({ ...who, offerTexts: e.target.checked })} />
                <span>{words.offer}</span>
              </label>
              <p className="bk-note">{words.note} <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a> and <a href="/terms" target="_blank" rel="noopener">Terms</a>.</p>
            </fieldset>
            {error ? <p className="bk-error" role="alert">{error} <a href={phone.href}>Call {phone.words}</a></p> : null}
            <button type="submit" className="bk-go" disabled={busy}>{busy ? 'Booking' : `Book ${dateWords(zone, time).split(',')[0]} at ${timeWords(zone, time)}`}</button>
            <p className="bk-note">You pay at your visit{total === null ? '' : `: ${money(total)}`}.</p>
          </form>
        ) : null}
      </section>
    </div>
  );
}
