import { useState } from 'react';
import api from '../api/axios';
import useFetch from '../hooks/useFetch';
import Status from '../components/Status';

const FILE_FIELD = 'proof'; // skillRoutes.js: upload.single('proof')
const pill = {
  pending: <span className="pill amber">Pending review</span>,
  approved: <span className="pill green">Verified</span>,
  rejected: <span className="pill red">Rejected</span>,
};

export default function Skills() {
  const { data, loading, error, reload } = useFetch('/skills/my');
  const [f, setF] = useState({ name: '', type: 'teach', proofLink: '' });
  const [file, setFile] = useState(null);
  const [pct, setPct] = useState(0);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const onChange = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const skills = data?.skills || [];
  const teach = skills.filter((s) => s.type === 'teach');
  const learn = skills.filter((s) => s.type === 'learn');

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (f.name.trim().length < 2) return setMsg({ type: 'danger', text: 'Enter a skill name' });
    if (f.type === 'teach' && !f.proofLink && !file)
      return setMsg({ type: 'danger', text: 'Teach skill needs a proof link or file' });
    if (file && file.size > 2 * 1024 * 1024) return setMsg({ type: 'danger', text: 'File must be under 2MB' });

    const fd = new FormData();
    fd.append('name', f.name);
    fd.append('type', f.type);
    if (f.type === 'teach') {
      fd.append('proofLink', f.proofLink);
      if (file) fd.append(FILE_FIELD, file);
    }
    try {
      setPct(1);
      const r = await api.post('/skills', fd, {
        onUploadProgress: (ev) => setPct(Math.max(1, Math.round((ev.loaded * 100) / (ev.total || 1)))),
      });
      setMsg({ type: 'success', text: r.data.message });
      setF({ name: '', type: 'teach', proofLink: '' });
      setFile(null);
      form.reset();
      reload();
    } catch (x) {
      setMsg({ type: 'danger', text: x.response?.data?.message || 'Failed' });
    } finally {
      setTimeout(() => setPct(0), 800);
    }
  };

  return (
    <main className="container pb-5">
      <h1 className="page-title">My skills</h1>
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="panel">
            <h3>Add a skill</h3>
            {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
            <form onSubmit={submit}>
              <label className="form-label">Skill name</label>
              <input name="name" className="form-control soft-input" placeholder="Java, Video editing, Guitar" value={f.name} onChange={onChange} />
              <label className="form-label mt-3">I want to</label>
              <div className="type-toggle">
                <input type="radio" name="type" id="tTeach" value="teach" checked={f.type === 'teach'} onChange={onChange} />
                <label htmlFor="tTeach">Teach this</label>
                <input type="radio" name="type" id="tLearn" value="learn" checked={f.type === 'learn'} onChange={onChange} />
                <label htmlFor="tLearn">Learn this</label>
              </div>
              {f.type === 'teach' && (
                <div>
                  <label className="form-label mt-3">Proof link (GitHub, portfolio, certificate)</label>
                  <input name="proofLink" className="form-control soft-input" placeholder="https://github.com/yourname" value={f.proofLink} onChange={onChange} />
                  <label className="form-label mt-3">Or upload proof (jpg, png, pdf, max 2MB)</label>
                  <input type="file" className="form-control soft-input" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setFile(e.target.files[0])} />
                  {pct > 0 && (
                    <div className="progress-track mt-3"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                  )}
                  <small className="text-muted d-block mt-2">Admin checks your proof before you can teach.</small>
                </div>
              )}
              <button className="btn-main w-100 mt-4">Add skill</button>
            </form>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="panel">
            <h3>I can teach</h3>
            <Status loading={loading} error={error} />
            {teach.map((s) => (
              <div className="row-item" key={s.id}>
                <div className="avatar-sm" style={{ background: '#cfeee2' }}>{s.name.slice(0, 2).toUpperCase()}</div>
                <div className="flex-grow-1">
                  <b className="text-capitalize">{s.name}</b>
                  <small className="d-block text-muted">
                    {s.proofFile && <a className="auth-link" href={`/uploads/${s.proofFile}`} target="_blank" rel="noreferrer">View file </a>}
                    {s.proofLink && <a className="auth-link" href={s.proofLink} target="_blank" rel="noreferrer">View link</a>}
                  </small>
                </div>
                {pill[s.status]}
              </div>
            ))}
          </div>
          <div className="panel mt-4">
            <h3>I want to learn</h3>
            <div className="d-flex flex-wrap gap-2 pt-1">
              {learn.map((s) => (
                <span key={s.id} className="pill purple text-capitalize" style={{ fontSize: '.9rem', padding: '8px 16px' }}>{s.name}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
