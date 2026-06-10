import React, { useState, useEffect } from 'react';
import { accountsAPI, transfersAPI } from '../services/api';
import Navbar from '../components/Navbar';
import './Transfer.css';

const fmt = (n) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ fromAccountId:'', toAccountId:'', amount:'', description:'' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    accountsAPI.getAll()
      .then(r => {
        const active = r.data.data.filter(a=>a.status==='active');
        setAccounts(active);
        if (active.length) setForm(f=>({...f,fromAccountId:active[0].accountId}));
      })
      .finally(()=>setPageLoading(false));
  }, []);

  const fromAcc = accounts.find(a=>a.accountId===form.fromAccountId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(null);
    if (!form.toAccountId.trim()) return setError('Destination account is required');
    if (form.fromAccountId===form.toAccountId) return setError('Source and destination cannot be the same');
    const amt = parseFloat(form.amount);
    if (isNaN(amt)||amt<=0) return setError('Enter a valid amount greater than zero');
    setLoading(true);
    try {
      const res = await transfersAPI.send({ fromAccountId:form.fromAccountId, toAccountId:form.toAccountId.trim(), amount:amt, description:form.description });
      setSuccess(res.data.data);
      setForm(f=>({...f,toAccountId:'',amount:'',description:''}));
      const r = await accountsAPI.getAll();
      setAccounts(r.data.data.filter(a=>a.status==='active'));
    } catch (err) {
      setError(err.response?.data?.error || 'Transfer failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="app-shell" data-testid="transfer-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header"><h1>Send Money</h1><p>Transfer funds instantly between NeoVault accounts</p></div>

        {pageLoading ? (
          <div className="loading-page"><div className="spinner spinner-lg" /></div>
        ) : (
          <div className="transfer-layout stagger">
            <div>
              {success && (
                <div className="transfer-success-banner" data-testid="transfer-success">
                  <div className="success-check">✓</div>
                  <div>
                    <p className="success-title">Transfer Successful!</p>
                    <p className="success-detail">Transaction ID: <code>{success.transactionId}</code></p>
                    <p className="success-detail">New balance: <strong>{fmt(success.newBalance)}</strong></p>
                  </div>
                </div>
              )}
              {error && <div className="alert alert-error" data-testid="transfer-error">⚠ {error}</div>}

              <div className="card">
                <form onSubmit={handleSubmit} data-testid="transfer-form" noValidate>
                  <div className="form-group">
                    <label>From Account</label>
                    <select data-testid="from-account-select" value={form.fromAccountId} onChange={e=>setForm({...form,fromAccountId:e.target.value})}>
                      {accounts.map(a=><option key={a.accountId} value={a.accountId}>{a.accountNumber} ({a.type}) — {fmt(a.balance)}</option>)}
                    </select>
                    {fromAcc && <p className="field-hint" data-testid="available-balance">Available balance: <strong>{fmt(fromAcc.balance)}</strong></p>}
                  </div>

                  <div className="form-group">
                    <label>Destination Account ID</label>
                    <input data-testid="to-account-input" type="text" placeholder="e.g. acc_003" value={form.toAccountId} onChange={e=>setForm({...form,toAccountId:e.target.value})} />
                    <p className="field-hint">Enter the recipient's NeoVault account ID</p>
                  </div>

                  <div className="form-group">
                    <label>Amount (USD)</label>
                    <div className="amount-field-wrap">
                      <span className="amount-prefix">$</span>
                      <input data-testid="amount-input" type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} className="amount-input-large" />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Description <span style={{fontWeight:400,color:'var(--text-4)'}}>— optional</span></label>
                    <input data-testid="description-input" type="text" placeholder="What's this for?" maxLength={200} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
                  </div>

                  <button type="submit" className="btn btn-primary" data-testid="transfer-submit" disabled={loading} style={{width:'100%',padding:'14px',borderRadius:'var(--radius-full)'}}>
                    {loading ? <><span className="spinner" style={{width:16,height:16,borderTopColor:'rgba(255,255,255,0.8)'}} /> Processing…</> : '↑ Send Transfer'}
                  </button>
                </form>
              </div>
            </div>

            <div>
              <div className="tip-card">
                <p className="tip-title">Transfer Info</p>
                <div className="tip-item">Transfers are instant and irreversible</div>
                <div className="tip-item">You need the recipient's Account ID</div>
                <div className="tip-item">Minimum amount: $0.01</div>
                <div className="tip-item">Frozen or closed accounts cannot receive funds</div>
                <div className="tip-item">Failed transfers are logged for your records</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
