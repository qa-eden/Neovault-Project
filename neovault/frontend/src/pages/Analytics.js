import React, { useState, useEffect } from 'react';
import { accountsAPI } from '../services/api';
import Navbar from '../components/Navbar';
import './Analytics.css';

const fmt = (n) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);

const CATEGORIES = [
  { name:'Food & Dining', icon:'🍔', color:'#EF4444', pct:28, amount:481 },
  { name:'Transport',     icon:'🚗', color:'#F59E0B', pct:18, amount:309 },
  { name:'Shopping',      icon:'🛍️', color:'#7C3AED', pct:22, amount:378 },
  { name:'Bills',         icon:'📋', color:'#2563EB', pct:20, amount:344 },
  { name:'Entertainment', icon:'🎬', color:'#00B67A', pct:12, amount:206 },
];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun'];
const INCOME_DATA  = [3200,3800,3400,4100,3900,4284];
const EXPENSE_DATA = [2100,2600,2300,2800,2500,1718];

export default function Analytics() {
  const [txs, setTxs] = useState([]);
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    (async () => {
      const ar = await accountsAPI.getAll();
      const accs = ar.data.data; setAccounts(accs);
      if (accs.length) {
        const tr = await accountsAPI.getTransactions(accs[0].accountId, {limit:20});
        setTxs(tr.data.data);
      }
    })();
  }, []);

  const totalSpent   = EXPENSE_DATA[5];
  const totalIncome  = INCOME_DATA[5];
  const saved        = totalIncome - totalSpent;
  const maxBar = Math.max(...INCOME_DATA, ...EXPENSE_DATA);

  return (
    <div className="app-shell" data-testid="analytics-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header">
          <h1>Analytics</h1>
          <p>Your spending & income insights for June 2025</p>
        </div>

        {/* KPI row */}
        <div className="kpi-row stagger">
          <div className="kpi-card card"><div className="kpi-icon" style={{background:'#E6F9F3',color:'#00B67A'}}>↑</div><div><p className="kpi-label">Monthly Income</p><p className="kpi-val text-green">{fmt(totalIncome)}</p></div></div>
          <div className="kpi-card card"><div className="kpi-icon" style={{background:'#FEF2F2',color:'#EF4444'}}>↓</div><div><p className="kpi-label">Total Spent</p><p className="kpi-val text-red">{fmt(totalSpent)}</p></div></div>
          <div className="kpi-card card"><div className="kpi-icon" style={{background:'#EFF6FF',color:'#2563EB'}}>💰</div><div><p className="kpi-label">Net Saved</p><p className="kpi-val">{fmt(saved)}</p></div></div>
          <div className="kpi-card card"><div className="kpi-icon" style={{background:'#F5F3FF',color:'#7C3AED'}}>📈</div><div><p className="kpi-label">Savings Rate</p><p className="kpi-val">{Math.round(saved/totalIncome*100)}%</p></div></div>
        </div>

        <div className="analytics-grid">
          {/* Bar chart */}
          <div className="card analytics-chart-card">
            <div className="chart-header"><p className="section-label" style={{margin:0}}>Income vs Expenses</p>
              <div className="chart-legend"><span className="legend-dot" style={{background:'#00B67A'}}/>Income <span className="legend-dot" style={{background:'#EF4444',marginLeft:12}}/>Expenses</div>
            </div>
            <div className="bar-chart">
              {MONTHS.map((m,i) => (
                <div key={m} className="bar-col">
                  <div className="bar-pair">
                    <div className="bar income-bar" style={{height:`${INCOME_DATA[i]/maxBar*140}px`}} title={fmt(INCOME_DATA[i])} />
                    <div className="bar expense-bar" style={{height:`${EXPENSE_DATA[i]/maxBar*140}px`}} title={fmt(EXPENSE_DATA[i])} />
                  </div>
                  <p className="bar-label">{m}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Category breakdown */}
          <div className="card">
            <p className="section-label">Spending by Category</p>
            <div className="categories-list">
              {CATEGORIES.map(c => (
                <div key={c.name} className="category-row">
                  <div className="cat-icon" style={{background:c.color+'18',color:c.color}}>{c.icon}</div>
                  <div className="cat-info">
                    <div className="cat-top"><span className="cat-name">{c.name}</span><span className="cat-amount">{fmt(c.amount)}</span></div>
                    <div className="cat-bar-track"><div className="cat-bar-fill" style={{width:`${c.pct}%`, background:c.color}} /></div>
                  </div>
                  <span className="cat-pct">{c.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent transactions table */}
        <div className="card" style={{marginTop:24}} data-testid="analytics-transactions">
          <p className="section-label">Recent Activity</p>
          {txs.length === 0
            ? <p className="empty-msg">No transactions to analyse yet</p>
            : txs.slice(0,8).map(tx => {
              const isDebit = tx.fromAccountId === accounts[0]?.accountId;
              return (
                <div key={tx.transactionId} className="tx-row">
                  <div className={`tx-dot ${tx.status}`} />
                  <div className="tx-info"><p className="tx-desc">{tx.description||'Transfer'}</p><p className="tx-date">{new Date(tx.createdAt).toLocaleDateString()}</p></div>
                  <span className={`tx-amount ${isDebit?'text-red':'text-green'}`}>{isDebit?'−':'+'}{fmt(tx.amount)}</span>
                </div>
              );
            })}
        </div>
      </main>
    </div>
  );
}
