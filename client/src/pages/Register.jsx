import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const onChange = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2) return setErr('Name must be at least 2 characters');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email');
    if (f.password.length < 6) return setErr('Password must be at least 6 characters');
    try {
      const u = await register(f.name, f.email, f.password);
      nav(u.role === 'admin' ? '/admin' : '/dashboard');
    } catch (x) {
      setErr(x.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <AuthShell
      title="Create your account" sub="Takes less than a minute."
      heroTitle="Teach what you know. Learn what you don't."
      notes={[['+1 credit', 'for every session you teach'], ['No money involved', 'time is the only currency']]}
      footer={<>Already a member? <Link to="/login" className="auth-link">Log in</Link></>}
    >
      {err && <div className="alert alert-danger">{err}</div>}
      <form onSubmit={submit} noValidate>
        <label className="form-label">Full name</label>
        <input name="name" className="form-control" placeholder="Your name" value={f.name} onChange={onChange} />
        <label className="form-label mt-3">Email</label>
        <input name="email" type="email" className="form-control" placeholder="name@college.edu" value={f.email} onChange={onChange} />
        <label className="form-label mt-3">Password</label>
        <input name="password" type="password" className="form-control" placeholder="At least 6 characters" value={f.password} onChange={onChange} />
        <button className="btn-main w-100 mt-4">Create account</button>
      </form>
    </AuthShell>
  );
}
