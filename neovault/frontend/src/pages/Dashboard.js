import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { accountsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const fmt = (n, c='USD') => new Intl.NumberFormat('en-US',{style:'currency',currency:c}).format(n);

export default function Dashboard() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const ar = await accountsAPI.getAll();
        const accs = ar.data.data; setAccounts(accs);
        if (accs.length) {
          const tr = await accountsAPI.getTransactions(accs[0].accountId, {limit:6});
          setTxs(tr.data.data);
        }
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const totalBalance = accounts.reduce((s,a) => s + (a.status==='active' ? a.balance : 0), 0);
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  const quickActions = [
    { icon:'↑', label:'Send Money', to:'/transfer', color:'#00B67A' },
    { icon:'💳', label:'My Cards',   to:'/cards',    color:'#2563EB' },
    { icon:'🎯', label:'Save',       to:'/savings',  color:'#7C3AED' },
    { icon:'💱', label:'Exchange',   to:'/exchange', color:'#F59E0B' },
    { icon:'📋', label:'Pay Bills',  to:'/bills',    color:'#EF4444' },
    { icon:'📊', label:'Analytics',  to:'/analytics',color:'#0D1117' },
  ];

  return (
    <div className="app-shell" data-testid="dashboard-page">
      <Navbar />
      <main className="page-body">
        {loading ? (
          <div className="loading-page"><div className="spinner spinner-lg" /><p>Loading your dashboard…</p></div>
        ) : (
          <div className="stagger">
            {/* Header */}
            <div className="dash-header">
              <div>
                <p className="dash-greeting" data-testid="welcome-message">{greeting}, {user?.firstName} 👋</p>
                <h1 className="dash-title">Here's your overview</h1>
              </div>
              <Link to="/transfer" className="btn btn-green btn-sm" data-testid="transfer-btn">+ Send Money</Link>
            </div>

            {/* Balance hero */}
            <div className="balance-hero" data-testid="total-balance-card">
              <div className="balance-hero-left">
                <p className="balance-label">Total Balance</p>
                <h2 className="balance-amount" data-testid="total-balance">{fmt(totalBalance)}</h2>
                <p className="balance-meta">{accounts.length} account{accounts.length!==1?'s':''} · USD</p>
              </div>
              <div className="balance-hero-right">
                <div className="balance-mini-stat">
                  <span className="mini-stat-icon text-green">↑</span>
                  <div><p className="mini-stat-val text-green">+$1,284</p><p className="mini-stat-label">Income this month</p></div>
                </div>
                <div className="balance-mini-stat">
                  <span className="mini-stat-icon text-red">↓</span>
                  <div><p className="mini-stat-val text-red">-$647</p><p className="mini-stat-label">Spent this month</p></div>
                </div>
              </div>
            </div>

            {/* Quick actions */}
            <div>
              <p className="section-label">Quick Actions</p>
              <div className="quick-actions">
                {quickActions.map(a => (
                  <Link key={a.to} to={a.to} className="quick-action-btn" data-testid={`quick-action-${a.label.toLowerCase().replace(/\s/g,'-')}`}>
                    <div className="qa-icon" style={{background: a.color+'18', color: a.color}}>{a.icon}</div>
                    <span>{a.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Accounts row */}
            <div>
              <p className="section-label">My Accounts</p>
              <div className="accounts-row" data-testid="accounts-list">
                {accounts.map(acc => (
                  <div key={acc.accountId} className={`account-pill card card-hover`} data-testid={`account-card-${acc.accountId}`}>
                    <div className="account-pill-top">
                      <span className="account-pill-type">{acc.type}</span>
                      <span className={`badge badge-${acc.status==='active'?'green':acc.status==='frozen'?'blue':'red'}`}>{acc.status}</span>
                    </div>
                    <p className="account-pill-num" data-testid={`account-number-${acc.accountId}`}>{acc.accountNumber}</p>
                    <p className="account-pill-bal" data-testid={`account-balance-${acc.accountId}`}>{fmt(acc.balance, acc.currency)}</p>
                    <Link to={`/transactions/${acc.accountId}`} className="account-pill-link">View history →</Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent transactions */}
            <div>
              <div className="section-row">
                <p className="section-label" style={{margin:0}}>Recent Transactions</p>
                {accounts[0] && <Link to={`/transactions/${accounts[0].accountId}`} className="section-link">See all</Link>}
              </div>
              <div className="card" data-testid="recent-transactions" style={{marginTop:14}}>
                {txs.length === 0
                  ? <p className="empty-msg">No transactions yet</p>
                  : txs.map(tx => {
                    const isDebit = tx.fromAccountId === accounts[0]?.accountId;
                    return (
                      <div key={tx.transactionId} className="tx-row" data-testid={`tx-row-${tx.transactionId}`}>
                        <div className={`tx-dot ${tx.status}`} />
                        <div className="tx-info">
                          <p className="tx-desc">{tx.description || 'Transfer'}</p>
                          <p className="tx-date">{new Date(tx.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</p>
                        </div>
                        <div className="tx-right">
                          <p className={`tx-amount ${isDebit?'text-red':'text-green'}`}>
                            {isDebit?'−':'+'}{ fmt(tx.amount)}
                          </p>
                          <span className={`badge badge-${tx.status==='completed'?'green':tx.status==='failed'?'red':'amber'}`}>{tx.status}</span>
                        </div>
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
