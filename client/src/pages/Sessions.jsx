import { useReducer, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import useFetch from '../hooks/useFetch';
import Status from '../components/Status';
import { useAuth } from '../context/AuthContext';

const reducer = (s, a) => {
  switch (a.type) {
    case 'skill': return { ...s, skill: a.v, page: 1 };
    case 'search': return { ...s, skill: s.input, page: 1 };
    case 'input': return { ...s, input: a.v };
    case 'date': return { ...s, date: a.v, page: 1 };
    case 'page': return { ...s, page: a.v };
    case 'reset': return { skill: '', input: '', date: '', page: 1 };
    default: return s;
  }
};

const pill = {
  open: <span className="pill amber">Open slot</span>,
  booked: <span className="pill purple">Booked</span>,
  completed: <span className="pill green">Completed</span>,
};

function Rate({ id, onDone }) {
  const [rating, setRating] = useState(5);
  const send = async () => {
    try {
      await api.post(`/feedback/${id}`, { rating: Number(rating) });
      onDone('Thanks for rating!', 'success');
    } catch (e) {
      onDone(e.response?.data?.message || 'Failed', 'danger');
    }
  };
  return (
    <div className="d-flex gap-1">
      <select className="form-select soft-input" style={{ padding: '4px 10px', width: 70 }} value={rating} onChange={(e) => setRating(e.target.value)}>
        {[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}
      </select>
      <button className="btn-soft sm" onClick={send}>Rate</button>
    </div>
  );
}

export default function Sessions() {
  const { user, refresh } = useAuth();
  const [sp] = useSearchParams();
  const first = sp.get('skill') || '';
  const [flt, dispatch] = useReducer(reducer, { skill: first, input: first, date: '', page: 1 });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [slot, setSlot] = useState({ skillName: '', date: '', time: '', meetLink: '' });

  const avail = useFetch('/sessions/available', { skill: flt.skill, date: flt.date, page: flt.page, limit: 5 });
  const mine = useFetch('/sessions/my');
  const skills = useFetch('/skills/my');
  const teachSkills = (skills.data?.skills || []).filter((s) => s.type === 'teach' && s.status === 'approved');
  const sc = (e) => setSlot({ ...slot, [e.target.name]: e.target.value });

  const act = async (fn, ok) => {
    setMsg({ type: '', text: '' });
    try {
      const r = await fn();
      setMsg({ type: 'success', text: ok(r) });
      avail.reload(); mine.reload(); refresh();
      return true;
    } catch (e) {
      setMsg({ type: 'danger', text: e.response?.data?.message || 'Failed' });
      return false;
    }
  };

  const addSlot = async (e) => {
    e.preventDefault();
    const name = slot.skillName || teachSkills[0]?.name;
    if (!name || !slot.date || !slot.time || !slot.meetLink)
      return setMsg({ type: 'danger', text: 'Fill all slot fields' });
    const ok = await act(() => api.post('/sessions/availability', { ...slot, skillName: name }), () => 'Slot created');
    if (ok) setSlot({ skillName: '', date: '', time: '', meetLink: '' });
  };

  const slots = avail.data?.sessions || [];
  const my = mine.data?.sessions || [];

  return (
    <main className="container pb-5">
      <h1 className="page-title">Sessions</h1>
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="panel">
            <h3>Create a slot</h3>
            <p className="text-muted small">Pick one of your verified skills and add a meeting link.</p>
            <form onSubmit={addSlot}>
              <label className="form-label">Skill</label>
              <select name="skillName" className="form-select soft-input" value={slot.skillName || teachSkills[0]?.name || ''} onChange={sc}>
                {teachSkills.map((s) => <option key={s.id}>{s.name}</option>)}
              </select>
              <div className="row g-2 mt-1">
                <div className="col-6"><label className="form-label">Date</label>
                  <input name="date" type="date" min={new Date().toISOString().slice(0, 10)} className="form-control soft-input" value={slot.date} onChange={sc} /></div>
                <div className="col-6"><label className="form-label">Time</label>
                  <input name="time" type="time" className="form-control soft-input" value={slot.time} onChange={sc} /></div>
              </div>
              <label className="form-label mt-3">Meeting link (Google Meet / Zoom)</label>
              <input name="meetLink" className="form-control soft-input" placeholder="https://meet.google.com/abc-defg-hij" value={slot.meetLink} onChange={sc} />
              <button className="btn-main w-100 mt-4">Create slot</button>
            </form>
          </div>

          <div className="panel mt-4">
            <h3>Find a session</h3>
            <form className="d-flex gap-2 mb-2" onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'search' }); }}>
              <input className="form-control soft-input" placeholder="Filter by skill, e.g. java" value={flt.input} onChange={(e) => dispatch({ type: 'input', v: e.target.value })} />
              <button className="btn-soft sm">Search</button>
            </form>
            <div className="d-flex gap-2 mb-2">
              <input type="date" className="form-control soft-input" value={flt.date} onChange={(e) => dispatch({ type: 'date', v: e.target.value })} />
              <button className="btn-soft sm" onClick={() => dispatch({ type: 'reset' })}>Reset</button>
            </div>
            <Status loading={avail.loading} error={avail.error} />
            {!avail.loading && slots.length === 0 && <p className="text-muted">No open slots found.</p>}
            {slots.map((s) => (
              <div className="row-item" key={s.id}>
                <div className="avatar-sm" style={{ background: '#ffe7a8' }}>{s.teacher.name.slice(0, 2).toUpperCase()}</div>
                <div className="flex-grow-1">
                  <b className="text-capitalize">{s.skillName}</b> <small className="text-muted">by {s.teacher.name}</small>
                  <small className="d-block text-muted">{s.date} at {s.time}</small>
                </div>
                <button className="btn-main" style={{ padding: '6px 18px', fontSize: '.85rem' }}
                  onClick={() => act(() => api.post(`/sessions/${s.id}/book`), () => 'Booked! Check My sessions for the call link.')}>
                  Book (1 credit)
                </button>
              </div>
            ))}
            {avail.data?.pages > 1 && (
              <div className="d-flex justify-content-between align-items-center mt-3">
                <button className="btn-soft sm" disabled={flt.page <= 1} onClick={() => dispatch({ type: 'page', v: flt.page - 1 })}>Prev</button>
                <small className="text-muted">Page {avail.data.page} of {avail.data.pages}</small>
                <button className="btn-soft sm" disabled={flt.page >= avail.data.pages} onClick={() => dispatch({ type: 'page', v: flt.page + 1 })}>Next</button>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-7">
          <div className="panel">
            <h3>My sessions</h3>
            <Status loading={mine.loading} error={mine.error} />
            {my.length === 0 && !mine.loading && <p className="text-muted">No sessions yet.</p>}
            {my.map((s) => {
              const teaching = s.teacher.id === user.id;
              const other = teaching ? s.learner?.name || 'nobody yet' : s.teacher.name;
              return (
                <div className="row-item" key={s.id}>
                  <div className="avatar-sm" style={{ background: teaching ? '#cfeee2' : '#e6dcfb' }}>{s.skillName.slice(0, 2).toUpperCase()}</div>
                  <div className="flex-grow-1">
                    <b className="text-capitalize">{s.skillName}</b>
                    <small className="d-block text-muted">{teaching ? 'You teach to' : 'You learn from'} {other} · {s.date} at {s.time}</small>
                  </div>
                  {pill[s.status]}
                  <div className="d-flex gap-1">
                    {s.status === 'booked' && <a className="btn-soft sm" href={s.meetLink} target="_blank" rel="noreferrer">Join call</a>}
                    {s.status === 'booked' && teaching && (
                      <button className="btn-main" style={{ padding: '6px 16px', fontSize: '.85rem' }}
                        onClick={() => act(() => api.put(`/sessions/${s.id}/complete`), () => 'Completed, credit transferred')}>
                        Mark complete
                      </button>
                    )}
                    {s.status === 'completed' && !teaching && <Rate id={s.id} onDone={(text, type) => setMsg({ text, type })} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
