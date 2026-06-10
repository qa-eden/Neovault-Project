import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './Profile.css';

export default function Profile() {
  const { user } = useAuth();
  const [tab, setTab] = useState('personal');
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ firstName: user?.firstName||'', lastName: user?.lastName||'', email: user?.email||'', phone: '+1-555-010-0001' });
  const [pwForm, setPwForm] = useState({ current:'', newPw:'', confirm:'' });

  const save = (e) => { e.preventDefault(); setSaved(true); setTimeout(()=>setSaved(false),2000); };

  const TABS = [['personal','👤','Personal Info'],['security','🔐','Security'],['notifications','🔔','Notifications'],['privacy','🔒','Privacy']];

  const SESSIONS = [
    { device:'Chrome — MacBook Pro', location:'Lagos, Nigeria', time:'Active now', current:true },
    { device:'Safari — iPhone 14',   location:'Lagos, Nigeria', time:'2 hours ago',  current:false },
    { device:'Chrome — Windows PC',  location:'Abuja, Nigeria', time:'Yesterday',    current:false },
  ];

  return (
    <div className="app-shell" data-testid="profile-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header"><h1>Profile & Security</h1><p>Manage your personal information and account security</p></div>

        {/* Avatar section */}
        <div className="profile-hero card stagger">
          <div className="profile-avatar-lg">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="profile-hero-info">
            <h2 className="profile-name">{user?.firstName} {user?.lastName}</h2>
            <p className="profile-email">{user?.email}</p>
            <div style={{display:'flex',gap:8,marginTop:10}}>
              <span className={`badge badge-${user?.role==='admin'?'blue':'green'}`}>{user?.role}</span>
              <span className="badge badge-green">✓ Verified</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" data-testid="edit-avatar-btn">Change Photo</button>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          {TABS.map(([id,icon,label])=>(
            <button key={id} className={`profile-tab ${tab===id?'active':''}`} onClick={()=>setTab(id)} data-testid={`tab-${id}`}>
              {icon} {label}
            </button>
          ))}
        </div>

        {tab==='personal' && (
          <div className="card fade-in" data-testid="personal-info-form">
            <h3 className="form-section-title">Personal Information</h3>
            <form onSubmit={save}>
              <div className="profile-form-grid">
                <div className="form-group"><label>First Name</label><input data-testid="profile-first-name" value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})}/></div>
                <div className="form-group"><label>Last Name</label><input data-testid="profile-last-name" value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})}/></div>
                <div className="form-group"><label>Email Address</label><input data-testid="profile-email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
                <div className="form-group"><label>Phone Number</label><input data-testid="profile-phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
              </div>
              {saved && <div className="alert alert-success">✓ Changes saved successfully</div>}
              <button type="submit" className="btn btn-primary" data-testid="save-profile-btn">Save Changes</button>
            </form>
          </div>
        )}

        {tab==='security' && (
          <div className="fade-in" data-testid="security-panel">
            <div className="card" style={{marginBottom:16}}>
              <h3 className="form-section-title">Change Password</h3>
              <div style={{maxWidth:420}}>
                <div className="form-group"><label>Current Password</label><input data-testid="current-password" type="password" placeholder="••••••••" value={pwForm.current} onChange={e=>setPwForm({...pwForm,current:e.target.value})}/></div>
                <div className="form-group"><label>New Password</label><input data-testid="new-password" type="password" placeholder="••••••••" value={pwForm.newPw} onChange={e=>setPwForm({...pwForm,newPw:e.target.value})}/></div>
                <div className="form-group"><label>Confirm New Password</label><input data-testid="confirm-password" type="password" placeholder="••••••••" value={pwForm.confirm} onChange={e=>setPwForm({...pwForm,confirm:e.target.value})}/></div>
                <button className="btn btn-primary" data-testid="update-password-btn">Update Password</button>
              </div>
            </div>
            <div className="card" style={{marginBottom:16}}>
              <h3 className="form-section-title">Two-Factor Authentication</h3>
              <div className="security-toggle-row">
                <div><p className="st-title">Authenticator App</p><p className="st-sub">Use Google Authenticator or similar</p></div>
                <div className="toggle-wrap"><input type="checkbox" id="2fa" className="toggle-input" data-testid="2fa-toggle"/><label htmlFor="2fa" className="toggle-label" /></div>
              </div>
              <div className="security-toggle-row">
                <div><p className="st-title">SMS Verification</p><p className="st-sub">Receive codes via text message</p></div>
                <div className="toggle-wrap"><input type="checkbox" id="sms" className="toggle-input" defaultChecked data-testid="sms-toggle"/><label htmlFor="sms" className="toggle-label" /></div>
              </div>
            </div>
            <div className="card">
              <h3 className="form-section-title">Active Sessions</h3>
              {SESSIONS.map((s,i)=>(
                <div key={i} className="session-row" data-testid={`session-${i}`}>
                  <div className="session-icon">{s.device.includes('iPhone')?'📱':'💻'}</div>
                  <div className="session-info"><p className="session-device">{s.device}{s.current&&<span className="current-tag">Current</span>}</p><p className="session-meta">{s.location} · {s.time}</p></div>
                  {!s.current && <button className="btn btn-danger btn-sm" data-testid={`revoke-session-${i}`}>Revoke</button>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab==='notifications' && (
          <div className="card fade-in" data-testid="notifications-panel">
            <h3 className="form-section-title">Notification Preferences</h3>
            {[['Transfer Alerts','Get notified on every send/receive','notif-transfer',true],['Low Balance Alerts','Alert when balance drops below $100','notif-balance',true],['Bill Reminders','Remind me 3 days before bills are due','notif-bills',true],['Promotional Emails','Offers and product updates from NeoVault','notif-promo',false],['Security Alerts','Login attempts and security events','notif-security',true]].map(([title,sub,id,on])=>(
              <div key={id} className="security-toggle-row">
                <div><p className="st-title">{title}</p><p className="st-sub">{sub}</p></div>
                <div className="toggle-wrap"><input type="checkbox" id={id} className="toggle-input" defaultChecked={on} data-testid={id}/><label htmlFor={id} className="toggle-label" /></div>
              </div>
            ))}
          </div>
        )}

        {tab==='privacy' && (
          <div className="card fade-in" data-testid="privacy-panel">
            <h3 className="form-section-title">Privacy Settings</h3>
            {[['Data Analytics','Help improve NeoVault by sharing anonymised usage data','privacy-analytics',true],['Personalised Ads','Allow targeted offers based on your activity','privacy-ads',false],['Third-Party Sharing','Share data with trusted partners for better rates','privacy-sharing',false]].map(([title,sub,id,on])=>(
              <div key={id} className="security-toggle-row">
                <div><p className="st-title">{title}</p><p className="st-sub">{sub}</p></div>
                <div className="toggle-wrap"><input type="checkbox" id={id} className="toggle-input" defaultChecked={on} data-testid={id}/><label htmlFor={id} className="toggle-label" /></div>
              </div>
            ))}
            <div className="danger-zone">
              <h4 className="dz-title">Danger Zone</h4>
              <p className="dz-sub">These actions are permanent and cannot be undone.</p>
              <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:16}}>
                <button className="btn btn-ghost btn-sm" data-testid="download-data-btn">📥 Download My Data</button>
                <button className="btn btn-danger btn-sm" data-testid="close-account-btn">🗑 Close Account</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
