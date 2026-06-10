import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';
import './Register.css';
import API from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', phone:'', password:'', confirmPassword:'' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name required';
    if (!form.lastName.trim())  e.lastName  = 'Last name required';
    if (!form.email.includes('@')) e.email  = 'Valid email required';
    if (!form.phone.trim())     e.phone     = 'Phone required';
    if (form.password.length < 8)          e.password = 'Minimum 8 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Must include an uppercase letter';
    else if (!/[0-9]/.test(form.password)) e.password = 'Must include a number';
    else if (!/[!@#$%^&*]/.test(form.password)) e.password = 'Must include a special character (!@#$%^&*)';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setApiError('');
    const errs = validate(); setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const res = await API.post('/auth/register', { firstName:form.firstName, lastName:form.lastName, email:form.email, phone:form.phone, password:form.password });
      const { token, user } = res.data.data;
      localStorage.setItem('nv_token', token);
      localStorage.setItem('nv_user', JSON.stringify(user));
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally { setLoading(false); }
  };

  const f = (field) => ({ value:form[field], onChange:e=>setForm({...form,[field]:e.target.value}) });

  return (
    <div className="login-page register-page" data-testid="register-page">
      <div className="login-brand">
        <div className="brand-logo">
          <div className="brand-mark">N</div>
          <span className="brand-name">NeoVault</span>
        </div>
        <h1 className="brand-headline">Open your<br /><em>account</em><br />today.</h1>
        <p className="brand-sub">No branches. No paperwork. Free to open and instant access — wherever you are.</p>
        <div className="brand-stats">
          <div className="stat-item"><div className="stat-num">Free</div><div className="stat-label">No monthly fees</div></div>
          <div className="stat-item"><div className="stat-num">2 min</div><div className="stat-label">To sign up</div></div>
        </div>
      </div>

      <div className="login-form-panel register-form-panel fade-in">
        <h2 className="form-panel-title">Create account</h2>
        <p className="form-panel-sub">Join thousands of NeoVault customers</p>

        {apiError && <div className="alert alert-error" data-testid="register-error">⚠ {apiError}</div>}

        <form onSubmit={handleSubmit} data-testid="register-form" noValidate>
          <div className="register-name-row">
            <div className="form-group">
              <label>First Name</label>
              <input data-testid="first-name-input" type="text" placeholder="John" {...f('firstName')} />
              {errors.firstName && <span className="form-error">{errors.firstName}</span>}
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input data-testid="last-name-input" type="text" placeholder="Doe" {...f('lastName')} />
              {errors.lastName && <span className="form-error">{errors.lastName}</span>}
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input data-testid="register-email-input" type="email" placeholder="you@example.com" {...f('email')} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input data-testid="phone-input" type="tel" placeholder="+1-555-000-0000" {...f('phone')} />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>
          <div className="form-group">
            <label>Password</label>
            <input data-testid="register-password-input" type="password" placeholder="••••••••" {...f('password')} />
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input data-testid="confirm-password-input" type="password" placeholder="••••••••" {...f('confirmPassword')} />
            {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
          </div>
          <button type="submit" className="btn btn-primary login-submit" data-testid="register-submit" disabled={loading}>
            {loading ? <><span className="spinner" style={{width:16,height:16,borderTopColor:'rgba(255,255,255,0.8)'}} /> Creating account…</> : 'Create Account'}
          </button>
        </form>
        <p className="form-link">Already have an account? <Link to="/login" data-testid="login-link">Sign in</Link></p>
      </div>
    </div>
  );
}
