import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import './Loans.css';

const fmt = (n) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);

const LOANS = [
  { id:'ln_001', type:'Personal Loan', amount:8000, outstanding:5240, rate:9.5, monthly:287, nextDue:'Jul 15, 2025', status:'active' },
  { id:'ln_002', type:'Credit Line',   amount:5000, outstanding:1200, rate:14.9, monthly:null, nextDue:'Jul 1, 2025', status:'active' },
];

const SCORE_COLOR = '#00B67A';

export default function Loans() {
  const [tab, setTab] = useState('overview');

  return (
    <div className="app-shell" data-testid="loans-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header"><h1>Loans & Credit</h1><p>Your borrowing overview and credit health</p></div>

        {/* Credit Score Banner */}
        <div className="credit-banner card stagger" data-testid="credit-score-card">
          <div className="credit-score-wrap">
            <svg viewBox="0 0 120 70" className="score-arc">
              <path d="M10 65 A50 50 0 0 1 110 65" stroke="#E2E6EE" strokeWidth="10" fill="none" strokeLinecap="round"/>
              <path d="M10 65 A50 50 0 0 1 110 65" stroke={SCORE_COLOR} strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray="157" strokeDashoffset="40"/>
            </svg>
            <div className="score-center"><p className="score-num">742</p><p className="score-label">Good</p></div>
          </div>
          <div className="credit-info">
            <h2 className="credit-title">Your Credit Score</h2>
            <p className="credit-sub">Your score improved by <strong className="text-green">+12 points</strong> this month.</p>
            <div className="credit-factors">
              {[['Payment History','Excellent','green'],['Credit Utilisation','Good','green'],['Credit Age','Fair','amber'],['Recent Enquiries','Good','green']].map(([k,v,c])=>(
                <div key={k} className="factor-row"><span className="factor-key">{k}</span><span className={`badge badge-${c}`}>{v}</span></div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="loan-tabs">
          {['overview','apply'].map(t=>(
            <button key={t} className={`loan-tab ${tab===t?'active':''}`} onClick={()=>setTab(t)} data-testid={`tab-${t}`}>
              {t==='overview'?'My Loans':'Apply for Loan'}
            </button>
          ))}
        </div>

        {tab==='overview' && (
          <div className="loans-list stagger" data-testid="loans-list">
            {LOANS.map(l=>{
              const pct = Math.round((l.amount-l.outstanding)/l.amount*100);
              return (
                <div key={l.id} className="loan-card card card-hover" data-testid={`loan-${l.id}`}>
                  <div className="loan-card-top">
                    <div><p className="loan-type">{l.type}</p><p className="loan-id">{l.id}</p></div>
                    <span className="badge badge-green">{l.status}</span>
                  </div>
                  <div className="loan-figures">
                    <div className="loan-fig"><p className="lf-label">Outstanding</p><p className="lf-val text-red">{fmt(l.outstanding)}</p></div>
                    <div className="loan-fig"><p className="lf-label">Original Amount</p><p className="lf-val">{fmt(l.amount)}</p></div>
                    <div className="loan-fig"><p className="lf-label">Interest Rate</p><p className="lf-val">{l.rate}% APR</p></div>
                    {l.monthly && <div className="loan-fig"><p className="lf-label">Monthly Payment</p><p className="lf-val">{fmt(l.monthly)}</p></div>}
                  </div>
                  <div className="loan-progress">
                    <div className="loan-bar-track"><div className="loan-bar-fill" style={{width:`${pct}%`}} /></div>
                    <p className="loan-bar-label">{pct}% paid off · Next due {l.nextDue}</p>
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{width:'100%',marginTop:14}} data-testid={`repay-${l.id}`}>Make a Payment</button>
                </div>
              );
            })}
          </div>
        )}

        {tab==='apply' && (
          <div className="apply-form card fade-up" data-testid="loan-application-form">
            <h2 className="modal-title" style={{fontSize:'1.2rem',marginBottom:20}}>Loan Application</h2>
            <div className="apply-grid">
              <div className="form-group"><label>Loan Purpose</label>
                <select data-testid="loan-purpose"><option>Personal</option><option>Education</option><option>Home Improvement</option><option>Medical</option><option>Business</option></select>
              </div>
              <div className="form-group"><label>Amount Requested ($)</label><input data-testid="loan-amount" type="number" placeholder="5000" /></div>
              <div className="form-group"><label>Repayment Term</label>
                <select data-testid="loan-term"><option>12 months</option><option>24 months</option><option>36 months</option><option>48 months</option></select>
              </div>
              <div className="form-group"><label>Monthly Income ($)</label><input data-testid="loan-income" type="number" placeholder="3500" /></div>
            </div>
            <div className="alert alert-info">Based on your credit score of 742, you qualify for rates as low as <strong>8.9% APR</strong>.</div>
            <button className="btn btn-primary" data-testid="submit-application" style={{width:'100%',padding:'14px'}}>Submit Application</button>
          </div>
        )}
      </main>
    </div>
  );
}
