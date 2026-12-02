import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import Status from '../components/Status';

const colors = ['#cfeee2', '#ffe7a8', '#e6dcfb', '#ffdad3'];
const ini = (n = '') => n.slice(0, 2).toUpperCase();

export default function Dashboard() {
  const { user } = useAuth();
  const profile = useFetch(`/profile/${user.id}`);
  const match = useFetch('/match');
  const sess = useFetch('/sessions/my');
  const mineSk = useFetch('/skills/my');
  if (user.role === 'admin') return <Navigate to="/admin" replace />;

  const st = profile.data?.stats || {};
  const skills = mineSk.data?.skills || [];
  const sessions = sess.data?.sessions || [];
  const matches = match.data?.matches || [];
  const upcoming = sessions.filter((s) => s.status === 'booked');
  const verified = skills.filter((s) => s.type === 'teach' && s.status === 'approved').length;
  const steps = [
    ['Add a skill you can teach', skills.some((s) => s.type === 'teach')],
    ['Get a skill verified by admin', verified > 0],
    ['Add something you want to learn', skills.some((s) => s.type === 'learn')],
    ['Book or create your first session', sessions.length > 0],
    ['Complete a session', (st.taught || 0) + (st.learned || 0) > 0],
  ];
  const done = steps.filter((s) => s[1]).length;

  return (
    <main className="container pb-5">
      <Status loading={false} error={profile.error || match.error || sess.error || mineSk.error} />
      <div className="welcome">
        <div>
          <h1>Hi {user.name}, ready to swap?</h1>
          <p className="mb-0 text-muted">Teach one session, earn one credit. Spend it learning anything.</p>
        </div>
        <div className="credit-box"><b>{user.credits}</b><small>learning credits</small></div>
      </div>

      <div className="row g-3 mt-1">
        {[['Sessions taught', st.taught || 0, '#cfeee2'], ['Sessions learned', st.learned || 0, '#ffe7a8'],
          ['Average rating', st.avgRating || 0, '#e6dcfb'], ['Verified skills', verified, '#ffdad3']].map(([k, v, c]) => (
          <div className="col-6 col-lg-3" key={k}><div className="stat" style={{ background: c }}><small>{k}</small><b>{v}</b></div></div>
        ))}
      </div>

      <div className="row g-4 mt-1">
        <div className="col-lg-6">
          <div className="panel h-100">
            <h3>Best matches for you</h3>
            {matches.length === 0 && <p className="text-muted">No matches yet.</p>}
            {matches.slice(0, 4).map((m, i) => (
              <div className="row-item" key={i}>
                <div className="avatar-sm" style={{ background: colors[i % 4] }}>{ini(m.teacher.name)}</div>
                <div className="flex-grow-1"><b>{m.teacher.name}</b><small className="d-block text-muted">Teaches {m.skill}</small></div>
                {m.mutual && <span className="pill green">Mutual match</span>}
                <Link className="btn-soft sm" to={`/sessions?skill=${encodeURIComponent(m.skill)}`}>Book</Link>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-6">
          <div className="panel h-100">
            <h3>Upcoming sessions</h3>
            {upcoming.length === 0 && <p className="text-muted">No upcoming sessions.</p>}
            {upcoming.map((s) => (
              <div className="row-item" key={s.id}>
                <div className="avatar-sm" style={{ background: '#e6dcfb' }}>{ini(s.skillName)}</div>
                <div className="flex-grow-1"><b className="text-capitalize">{s.skillName}</b><small className="d-block text-muted">{s.date} at {s.time}</small></div>
                <span className={`pill ${s.teacher.id === user.id ? 'purple' : 'green'}`}>{s.teacher.id === user.id ? 'You teach' : 'You learn'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="row g-4 mt-1">
        <div className="col-lg-7">
          <div className="panel h-100">
            <h3>Getting started</h3>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${(done / steps.length) * 100}%` }} /></div>
            <div className="mt-3">
              {steps.map(([t, ok]) => (
                <div key={t} className={`check-row ${ok ? 'done' : ''}`}><span className="check-dot">{ok ? '✓' : ''}</span>{t}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-lg-5 d-flex flex-column gap-3">
          <Link to="/skills" className="quick" style={{ background: '#cfeee2' }}><b>Add a skill</b><small>Teach what you know, get verified</small><span>→</span></Link>
          <Link to="/sessions" className="quick" style={{ background: '#ffe7a8' }}><b>Find a session</b><small>Book a slot and start learning</small><span>→</span></Link>
          <Link to="/sessions" className="quick" style={{ background: '#e6dcfb' }}><b>Create a slot</b><small>Set your availability and earn credits</small><span>→</span></Link>
        </div>
      </div>
    </main>
  );
}
