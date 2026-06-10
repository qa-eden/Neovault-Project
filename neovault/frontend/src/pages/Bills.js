import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import './Bills.css';

const fmt = (n) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);

const BILLS = [
  { id:'b1', name:'Netflix', icon:'📺', category:'Entertainment', amount:15.99, dueDate:'Jul 3', status:'upcoming', auto:true },
  { id:'b2', name:'Spotify', icon:'🎵', category:'Entertainment', amount:9.99, dueDate:'Jul 5', status:'upcoming', auto:true },
  { id:'b3', name:'Electricity', icon:'⚡', category:'Utilities', amount:87.40, dueDate:'Jul 8', status:'due-soon', auto:false },
  { id:'b4', name:'Internet', icon:'🌐', category:'Utilities', amount:59.99, dueDate:'Jul 10', status:'upcoming', auto:true },
  { id:'b5', name:'Rent', icon:'🏠', category:'Housing', amount:1200.00, dueDate:'Jul 1', status:'paid', auto:false },
  { id:'b6', name:'Water Bill', icon:'💧', category:'Utilities', amount:34.20, dueDate:'Jun 28', status:'overdue', auto:false },
];

export default function Bills() {
  const [bills, setBills] = useState(BILLS);
  const [paying, setPaying] = useState(null);

  const pay = (id) => {
    setPaying(id);
    setTimeout(() => {
      setBills(b => b.map(bill => bill.id===id ? {...bill,status:'paid'} : bill));
      setPaying(null);
    }, 1200);
  };

  const statusCfg = { upcoming:['badge-blue','Upcoming'], 'due-soon':['badge-amber','Due Soon'], paid:['badge-green','Paid'], overdue:['badge-red','Overdue'] };
  const upcoming = bills.filter(b=>b.status!=='paid');
  const totalDue = upcoming.reduce((s,b)=>s+b.amount,0);

  return (
    <div className="app-shell" data-testid="bills-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:12}}>
          <div><h1>Bill Payments</h1><p>Manage and pay your recurring bills</p></div>
          <button className="btn btn-primary btn-sm" data-testid="add-bill-btn">+ Add Bill</button>
        </div>

        {/* Summary */}
        <div className="bills-summary stagger">
          <div className="bill-sum-card card"><div className="bsc-icon" style={{background:'#FEF2F2',color:'#EF4444'}}>📋</div><div><p className="kpi-label">Due This Month</p><p className="kpi-val text-red">{fmt(totalDue)}</p></div></div>
          <div className="bill-sum-card card"><div className="bsc-icon" style={{background:'#FFFBEB',color:'#F59E0B'}}>⚠️</div><div><p className="kpi-label">Overdue</p><p className="kpi-val">{bills.filter(b=>b.status==='overdue').length} bills</p></div></div>
          <div className="bill-sum-card card"><div className="bsc-icon" style={{background:'#E6F9F3',color:'#00B67A'}}>✅</div><div><p className="kpi-label">Paid This Month</p><p className="kpi-val text-green">{bills.filter(b=>b.status==='paid').length} bills</p></div></div>
          <div className="bill-sum-card card"><div className="bsc-icon" style={{background:'#EFF6FF',color:'#2563EB'}}>🔄</div><div><p className="kpi-label">Auto-Pay Active</p><p className="kpi-val">{bills.filter(b=>b.auto).length} bills</p></div></div>
        </div>

        {/* Bills list */}
        <div className="card stagger" style={{marginTop:24}} data-testid="bills-list">
          <p className="section-label">All Bills</p>
          {bills.map(bill => {
            const [badgeClass, badgeLabel] = statusCfg[bill.status]||['badge-gray','Unknown'];
            return (
              <div key={bill.id} className="bill-row" data-testid={`bill-${bill.id}`}>
                <div className="bill-icon">{bill.icon}</div>
                <div className="bill-info">
                  <p className="bill-name">{bill.name}</p>
                  <p className="bill-meta">{bill.category} · Due {bill.dueDate} {bill.auto && <span className="auto-tag">Auto-Pay</span>}</p>
                </div>
                <p className="bill-amount">{fmt(bill.amount)}</p>
                <span className={`badge ${badgeClass}`}>{badgeLabel}</span>
                {bill.status !== 'paid' ? (
                  <button
                    className="btn btn-green btn-sm"
                    onClick={()=>pay(bill.id)}
                    disabled={paying===bill.id}
                    data-testid={`pay-${bill.id}`}
                  >
                    {paying===bill.id ? <span className="spinner" style={{width:14,height:14}} /> : 'Pay Now'}
                  </button>
                ) : (
                  <span className="paid-check">✓ Paid</span>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
