import { useState } from 'react';
import api from '../api/axios';
import useFetch from '../hooks/useFetch';
import Status from '../components/Status';

const pill = {
  pending: <span className="pill amber">Pending</span>,
  approved: <span className="pill green">Verified</span>,
  rejected: <span className="pill red">Rejected</span>,
};

export default function Admin() {
  const [flt, setFlt] = useState('pending');
  const stats = useFetch('/admin/stats');
  const skills = useFetch('/admin/skills', { status: flt });
  const users = useFetch('/admin/users');
  const [msg, setMsg] = useState('');
  const s = stats.data;

  const decide = async (id, status) => {
    try {
      await api.put(`/admin/skills/${id}`, { status });
      setMsg('');
      skills.reload(); stats.reload();
    } catch (e) { setMsg(e.response?.data?.message || 'Failed'); }
  };

  const cards = [
    ['Total users', s?.users ?? 0, '#cfeee2'], ['Pending skills', s?.skills.pending ?? 0, '#ffe7a8'],
    ['Verified skills', s?.skills.approved ?? 0, '#e6dcfb'], ['Sessions', s?.sessions ?? 0, '#ffdad3'],
    ['Completed', s?.completed ?? 0, '#d6eefb'],
  ];

  return (
    <main className="container pb-5">
      <h1 className="page-title">Admin panel</h1>
      {msg && <div className="alert alert-danger">{msg}</div>}
      <div className="row g-3">
        {cards.map(([k, v, c]) => (
          <div className="col-6 col-lg" key={k}><div className="stat" style={{ background: c }}><small>{k}</small><b>{v}</b></div></div>
        ))}
      </div>

      <div className="panel mt-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <h3 className="mb-0">Skill requests</h3>
          <div className="type-toggle" style={{ width: 320 }}>
            {[['pending', 'Pending'], ['approved', 'Verified'], ['rejected', 'Rejected']].map(([v, t]) => (
              <span key={v} style={{ display: 'contents' }}>
                <input type="radio" name="flt" id={`f${v}`} checked={flt === v} onChange={() => setFlt(v)} />
                <label htmlFor={`f${v}`}>{t}</label>
              </span>
            ))}
          </div>
        </div>
        <Status loading={skills.loading} error={skills.error} />
        {!skills.loading && skills.data?.skills.length === 0 && <p className="text-muted">Nothing here.</p>}
        {skills.data?.skills.map((k) => (
          <div className="row-item" key={k.id}>
            <div className="avatar-sm" style={{ background: '#cfeee2' }}>{k.name.slice(0, 2).toUpperCase()}</div>
            <div className="flex-grow-1">
              <b className="text-capitalize">{k.name}</b> <small className="text-muted">by {k.user?.name} ({k.user?.email})</small>
              <small className="d-block">
                {k.proofFile && <a className="auth-link" href={`/uploads/${k.proofFile}`} target="_blank" rel="noreferrer">View uploaded proof</a>}
                {k.proofLink && <a className="auth-link ms-2" href={k.proofLink} target="_blank" rel="noreferrer">Open proof link</a>}
              </small>
            </div>
            {pill[k.status]}
            <div className="d-flex gap-1">
              {k.status !== 'approved' && <button className="btn-main" style={{ padding: '6px 16px', fontSize: '.85rem' }} onClick={() => decide(k.id, 'approved')}>Approve</button>}
              {k.status !== 'rejected' && <button className="btn-soft sm" onClick={() => decide(k.id, 'rejected')}>Reject</button>}
            </div>
          </div>
        ))}
      </div>

      <div className="panel mt-4">
        <h3>All users</h3>
        {users.data?.users.map((u) => (
          <div className="row-item" key={u.id}>
            <div className="avatar-sm" style={{ background: '#e6dcfb' }}>{u.name.slice(0, 2).toUpperCase()}</div>
            <div className="flex-grow-1"><b>{u.name}</b><small className="d-block text-muted">{u.email}</small></div>
            <span className={`pill ${u.role === 'admin' ? 'purple' : 'green'}`}>{u.role}</span>
            <span className="pill amber">{u.credits} credits</span>
          </div>
        ))}
      </div>
    </main>
  );
}
