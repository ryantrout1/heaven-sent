'use client';
import { useState } from 'react';
import { dateWords, timeWords } from '../../lib/booking/clock.mjs';
import TimePicker, { ask } from './TimePicker';

/** Moving or cancelling a booking, from the link in the text. */
export default function ManageVisit({ token, visit, phone }) {
  const [mode, setMode] = useState(null);
  const [time, setTime] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  if (visit.status !== 'booked') return <p className="bk-go-row"><a className="bk-go" href="/book">Book another time</a></p>;
  if (!visit.canChange) return <p className="bk-lead">Your visit is less than {visit.cancelHours} hours away. To change it, please call <a href={phone.href}>{phone.words}</a>.</p>;

  async function send(op, input) {
    setBusy(true);
    setError(null);
    try {
      const out = await ask(op, { token, ...input });
      window.location.assign(`/booked/${out.token || token}${op === 'move' ? '?moved=1' : ''}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      if (err.code === 'gone') { setTime(null); setReload((n) => n + 1); }
    }
  }
  return (
    <div className="bk-manage">
      {mode === null ? (
        <p className="bk-go-row">
          <button type="button" className="bk-quiet" onClick={() => setMode('move')}>Move it</button>
          <button type="button" className="bk-quiet" onClick={() => setMode('cancel')}>Cancel it</button>
        </p>
      ) : null}
      {error ? <p className="bk-error" role="alert">{error}</p> : null}
      {mode === 'move' ? (
        <>
          <h2>Pick a new time</h2>
          <TimePicker op="visitTimes" question={{ token }} value={time} onPick={setTime} reload={reload} />
          <p className="bk-go-row">
            <button type="button" className="bk-go" disabled={!time || busy} onClick={() => send('move', { startsAt: time })}>{busy ? 'Moving' : time ? `Move to ${dateWords(visit.zone, time)}, ${timeWords(visit.zone, time)}` : 'Move it'}</button>
            <button type="button" className="bk-quiet" onClick={() => setMode(null)}>Keep my time</button>
          </p>
        </>
      ) : null}
      {mode === 'cancel' ? (
        <>
          <h2>Cancel this visit?</h2>
          <p className="bk-go-row">
            <button type="button" className="bk-go" disabled={busy} onClick={() => send('cancel', {})}>{busy ? 'Cancelling' : 'Yes, cancel it'}</button>
            <button type="button" className="bk-quiet" onClick={() => setMode(null)}>Keep my time</button>
          </p>
        </>
      ) : null}
    </div>
  );
}
