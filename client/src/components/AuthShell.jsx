import { Link } from 'react-router-dom';

export default function AuthShell({ title, sub, heroTitle, notes, children, footer }) {
  return (
    <div className="auth-wrap">
      <div className="auth-art d-none d-lg-flex">
        <Link to="/" className="brand">Skill<span>Swap</span></Link>
        <div>
          <h1>{heroTitle}</h1>
          {notes.map(([b, s], i) => (
            <div key={b} className={`arch-note ${i === 0 ? 'mt-4' : ''}`}><b>{b}</b><small>{s}</small></div>
          ))}
        </div>
      </div>
      <div className="auth-form">
        <div className="auth-box">
          <h2>{title}</h2>
          <p className="text-muted mb-4">{sub}</p>
          {children}
          <p className="mt-4 text-center text-muted">{footer}</p>
        </div>
      </div>
    </div>
  );
}
