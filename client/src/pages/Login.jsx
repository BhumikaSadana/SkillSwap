import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.email || !f.password) return setErr('All fields are required');
    setBusy(true);
    setErr('');
    try {
      const u = await login(f.email, f.password);
      nav(u.role === 'admin' ? '/admin' : '/dashboard');
    } catch (x) {
      setErr(x.response?.data?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back" sub="Log in to continue swapping."
      heroTitle="Your next skill is one swap away."
      notes={[['2 free credits', 'waiting for new members'], ['Verified teachers', 'every skill is checked by admin']]}
      footer={<>New here? <Link to="/register" className="auth-link">Create an account</Link></>}
    >
      {err && <div className="alert alert-danger">{err}</div>}
      <form onSubmit={submit}>
        <label className="form-label">Email</label>
        <input name="email" type="email" className="form-control" placeholder="name@college.edu" value={f.email} onChange={onChange} />
        <label className="form-label mt-3">Password</label>
        <input name="password" type="password" className="form-control" placeholder="Your password" value={f.password} onChange={onChange} />
        <button className="btn-main w-100 mt-4" disabled={busy}>{busy ? 'Please wait...' : 'Log in'}</button>
      </form>
    </AuthShell>
  );
}
