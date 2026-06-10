import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check your credentials.');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page" data-testid="login-page">
      <div className="login-brand">
        <div className="brand-logo">
          <div className="brand-mark">N</div>
          <span className="brand-name">NeoVault</span>
        </div>
        <h1 className="brand-headline">Your money,<br /><em>simplified.</em></h1>
        <p className="brand-sub">Banking that actually makes sense. No hidden fees, no long queues, no confusion.</p>
        <div className="brand-stats">
          <div className="stat-item"><div className="stat-num">$2.4B</div><div className="stat-label">Processed monthly</div></div>
          <div className="stat-item"><div className="stat-num">99.9%</div><div className="stat-label">Uptime SLA</div></div>
          <div className="stat-item"><div className="stat-num">128-bit</div><div className="stat-label">Encryption</div></div>
        </div>
      </div>

      <div className="login-form-panel fade-in">
        <h2 className="form-panel-title">Welcome back</h2>
        <p className="form-panel-sub">Sign in to your NeoVault account</p>

        {error && <div className="alert alert-error" data-testid="login-error" role="alert">⚠ {error}</div>}

        <form onSubmit={handleSubmit} data-testid="login-form" noValidate>
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input id="email" data-testid="email-input" type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm({...form, email: e.target.value})} autoComplete="email" />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" data-testid="password-input" type="password" placeholder="••••••••"
              value={form.password} onChange={e => setForm({...form, password: e.target.value})} autoComplete="current-password" />
          </div>
          <button type="submit" className="btn btn-primary login-submit" data-testid="login-submit" disabled={loading}>
            {loading ? <><span className="spinner" style={{width:16,height:16,borderTopColor:'rgba(255,255,255,0.8)'}} /> Signing in…</> : 'Sign In'}
          </button>
        </form>

        <p className="form-link">No account? <Link to="/register" data-testid="register-link">Create one free</Link></p>

        <div className="demo-creds">
          <div className="demo-creds-label">Demo Credentials</div>
          <div className="demo-row"><span>Customer</span><code>john.doe@neovault.io / Password123!</code></div>
          <div className="demo-row"><span>Admin (Ella)</span><code>ella.admin@neovault.io / AdminPass456!</code></div>
        </div>
      </div>
    </div>
  );
}
