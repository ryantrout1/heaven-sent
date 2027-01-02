'use client';
import { useCallback, useEffect, useState } from 'react';
import { addDays, dayParts, hourOf, timeWords } from '../../lib/booking/clock.mjs';

const STEP = 14;
const PARTS = [['Morning', 0, 12], ['Afternoon', 12, 17], ['Evening', 17, 24]];

export async function ask(op, input) {
  const res = await fetch('/api/booking', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op, input }) }).catch(() => null);
  const body = res ? await res.json().catch(() => null) : null;
  if (!res || !res.ok || !body) throw Object.assign(new Error((body && body.error) || 'That did not go through. Check your connection and try again.'), { code: body && body.code });
  return body;
}

/** The open days, then the open times of the one picked. `question` says what for; `reload` asks again after a time is lost. */
export default function TimePicker({ op, question, value, onPick, reload = 0 }) {
  const [days, setDays] = useState([]);
  const [next, setNext] = useState(null);
  const [zone, setZone] = useState('America/Phoenix');
  const [day, setDay] = useState(null);
  const [state, setState] = useState('loading');
  const key = JSON.stringify(question);

  const load = useCallback(async (from) => {
    setState(from ? 'more' : 'loading');
    try {
      let at = from;
      let found = [];
      let out;
      // An empty fortnight goes on to the next, so "nothing open" is only said when it is true.
      for (let i = 0; i < 4 && found.length === 0; i += 1) {
        out = await ask(op, { ...JSON.parse(key), days: STEP, ...(at ? { from: at } : {}) });
        found = out.days;
        at = addDays(at || new Date().toLocaleDateString('en-CA', { timeZone: out.zone }), STEP);
        if (at > out.last) break;
      }
      setZone(out.zone);
      setDays((was) => (from ? [...was, ...found] : found));
      setNext(at <= out.last ? at : null);
      if (!from) setDay(found.length ? found[0].day : null);
      setState('ready');
    } catch (err) {
      setState(err.message);
    }
  }, [op, key]);

  useEffect(() => { load(null); }, [load, reload]);

  if (state === 'loading') return <p className="bk-note" role="status">Finding open times.</p>;
  if (state !== 'ready' && state !== 'more') return <p className="bk-error" role="alert">{state}</p>;
  if (!days.length) return <p className="bk-note">Nothing is open online in the next few weeks. Please call, and we will find you a time.</p>;
  const open = days.find((d) => d.day === day) || days[0];
  return (
    <div className="bk-when">
      <div className="bk-days" role="group" aria-label="Day">
        {days.map((d) => {
          const p = dayParts(d.day);
          return (
            <button key={d.day} type="button" className="bk-day" aria-pressed={d.day === open.day} aria-label={p.full} onClick={() => { setDay(d.day); onPick(null); }}>
              <span>{p.weekday}</span>
              <strong>{p.date}</strong>
              <span>{p.month}</span>
            </button>
          );
        })}
        {next ? <button type="button" className="bk-day bk-later" disabled={state === 'more'} onClick={() => load(next)}>Later dates</button> : null}
      </div>
      <p className="bk-dayname">{dayParts(open.day).full}</p>
      {PARTS.map(([name, from, to]) => {
        const times = open.times.filter((t) => hourOf(zone, t) >= from && hourOf(zone, t) < to);
        if (!times.length) return null;
        return (
          <div key={name} className="bk-part" role="group" aria-label={name}>
            <h3>{name}</h3>
            <div className="bk-times">
              {times.map((t) => <button key={t} type="button" className="bk-time" aria-pressed={t === value} onClick={() => onPick(t)}>{timeWords(zone, t)}</button>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
