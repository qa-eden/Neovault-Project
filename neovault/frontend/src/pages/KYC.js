import React, { useState, useEffect } from 'react';
import { kycAPI } from '../services/api';
import Navbar from '../components/Navbar';
import './KYC.css';

const STATUS_CONFIG = {
  not_submitted: { label:'Not Submitted', badge:'badge-gray', icon:'○', message:'Submit your identity documents to unlock full account features.' },
  pending:       { label:'Under Review',  badge:'badge-amber', icon:'⟳', message:'Your documents are being reviewed. This typically takes 1–2 business days.' },
  approved:      { label:'Approved',      badge:'badge-green', icon:'✓', message:'Your identity has been verified. You have full access to all features.' },
  rejected:      { label:'Rejected',      badge:'badge-red',  icon:'✕', message:'Your submission was rejected. Please review the notes below and resubmit.' },
};

export default function KYC() {
  const [status, setStatus] = useState(null);
  const [form, setForm] = useState({ documentType:'passport', documentNumber:'' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    kycAPI.getStatus().then(r=>setStatus(r.data.data)).catch(()=>setError('Failed to load KYC status')).finally(()=>setPageLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    if (!form.documentNumber.trim()) return setError('Document number is required');
    setLoading(true);
    try {
      const res = await kycAPI.submit(form);
      setSuccess(res.data.message);
      setStatus({ status:'pending', documentType:form.documentType, submittedAt:new Date().toISOString() });
      setForm({ documentType:'passport', documentNumber:'' });
    } catch (err) { setError(err.response?.data?.error||'Submission failed'); }
    finally { setLoading(false); }
  };

  const cfg = status ? STATUS_CONFIG[status.status]||STATUS_CONFIG['not_submitted'] : null;
  const canSubmit = !status || status.status==='not_submitted' || status.status==='rejected';

  return (
    <div className="app-shell" data-testid="kyc-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header"><h1>KYC Verification</h1><p>Identity verification required for full account access</p></div>
        {pageLoading ? <div className="loading-page"><div className="spinner spinner-lg" /></div> : (
          <div className="kyc-layout stagger">
            {status && (
              <div className={`kyc-status-card card kyc-status-${status.status}`} data-testid="kyc-status-card">
                <div className="kyc-status-top">
                  <div className="kyc-status-icon">{cfg.icon}</div>
                  <div>
                    <p className="kyc-status-title">Verification Status</p>
                    <span className={`badge ${cfg.badge}`} data-testid="kyc-status-badge">{cfg.label}</span>
                  </div>
                </div>
                <p className="kyc-status-message">{cfg.message}</p>
                {status.notes && <div className="kyc-notes" data-testid="kyc-rejection-notes"><strong>Reviewer Notes:</strong> {status.notes}</div>}
                {status.submittedAt && <p className="kyc-meta">Submitted {new Date(status.submittedAt).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</p>}
              </div>
            )}

            {canSubmit && (
              <div className="card" data-testid="kyc-form-card">
                <h2 className="kyc-form-title">{status?.status==='rejected'?'Resubmit Documents':'Submit Identity Documents'}</h2>
                <p className="kyc-form-sub">Provide a valid government-issued ID to verify your identity.</p>
                {error   && <div className="alert alert-error"   data-testid="kyc-error">⚠ {error}</div>}
                {success && <div className="alert alert-success" data-testid="kyc-success">✓ {success}</div>}
                <form onSubmit={handleSubmit} data-testid="kyc-form" noValidate>
                  <div className="form-group">
                    <label>Document Type</label>
                    <select data-testid="document-type-select" value={form.documentType} onChange={e=>setForm({...form,documentType:e.target.value})}>
                      <option value="passport">Passport</option>
                      <option value="drivers_license">Driver's License</option>
                      <option value="national_id">National ID</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Document Number</label>
                    <input data-testid="document-number-input" type="text" placeholder="e.g. AB1234567" value={form.documentNumber} onChange={e=>setForm({...form,documentNumber:e.target.value})} />
                  </div>
                  <div className="kyc-disclaimer">
                    <span>🔒</span>
                    <p>Your documents are encrypted and stored securely in compliance with applicable data protection regulations.</p>
                  </div>
                  <button type="submit" className="btn btn-primary" data-testid="kyc-submit" disabled={loading} style={{width:'100%',padding:'14px',borderRadius:'var(--radius-full)'}}>
                    {loading ? <><span className="spinner" style={{width:16,height:16,borderTopColor:'rgba(255,255,255,0.8)'}} /> Submitting…</> : 'Submit for Verification'}
                  </button>
                </form>
              </div>
            )}

            <div className="card">
              <p className="section-label">Verification Steps</p>
              <div className="step-list">
                {['Submit documents','Admin review (1–2 days)','Receive decision','Full access unlocked'].map((step,i)=>{
                  const done = (status?.status==='approved')||(status?.status==='pending'&&i<2)||(status?.status==='rejected'&&i<2);
                  return (
                    <div key={i} className={`step-item${done?' done':''}`}>
                      <div className="step-num">{done?'✓':i+1}</div>
                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
