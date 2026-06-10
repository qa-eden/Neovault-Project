import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { accountsAPI } from '../services/api';
import Navbar from '../components/Navbar';
import './Transactions.css';

const fmt = (n) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);

export default function Transactions() {
  const { accountId } = useParams();
  const [account, setAccount] = useState(null);
  const [txs, setTxs] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [ar, tr] = await Promise.all([
          accountsAPI.getById(accountId),
          accountsAPI.getTransactions(accountId, { page, limit:10, ...(statusFilter&&{status:statusFilter}) }),
        ]);
        setAccount(ar.data.data);
        setTxs(tr.data.data);
        setPagination(tr.data.pagination);
      } catch {}
      finally { setLoading(false); }
    })();
  }, [accountId, page, statusFilter]);

  return (
    <div className="app-shell" data-testid="transactions-page">
      <Navbar />
      <main className="page-body">
        <Link to="/dashboard" className="back-link">← Back to Dashboard</Link>
        <div className="page-header">
          <h1>Transaction History</h1>
          {account && <p>{account.accountNumber} · Balance: <strong>{fmt(account.balance)}</strong></p>}
        </div>

        <div className="tx-filters">
          <span className="filter-label">Filter:</span>
          <div className="filter-btns">
            {['','completed','failed','pending'].map(s=>(
              <button key={s} data-testid={`filter-${s||'all'}`} className={`filter-btn${statusFilter===s?' active':''}`} onClick={()=>{setStatusFilter(s);setPage(1);}}>
                {s||'All'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loading-page"><div className="spinner spinner-lg" /></div>
        ) : (
          <>
            <div className="card fade-in" data-testid="transactions-table">
              {txs.length===0 ? <p className="empty-msg">No transactions found</p> : (
                <table className="tx-table">
                  <thead><tr><th>Date</th><th>Description</th><th>From</th><th>To</th><th>Amount</th><th>Status</th></tr></thead>
                  <tbody>
                    {txs.map(tx=>{
                      const isDebit = tx.fromAccountId===accountId;
                      return (
                        <tr key={tx.transactionId} data-testid={`tx-${tx.transactionId}`}>
                          <td>{new Date(tx.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</td>
                          <td>{tx.description||'—'}</td>
                          <td><code>{tx.fromAccountId}</code></td>
                          <td><code>{tx.toAccountId}</code></td>
                          <td className={`tx-amount-cell ${isDebit?'text-red':'text-green'}`}>{isDebit?'−':'+'}{fmt(tx.amount)}</td>
                          <td><span className={`badge badge-${tx.status==='completed'?'green':tx.status==='failed'?'red':'amber'}`}>{tx.status}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
            {pagination.totalPages>1 && (
              <div className="pagination">
                <button className="btn btn-ghost btn-sm" data-testid="prev-page" disabled={page===1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
                <span className="page-info">Page {pagination.page} of {pagination.totalPages}</span>
                <button className="btn btn-ghost btn-sm" data-testid="next-page" disabled={page===pagination.totalPages} onClick={()=>setPage(p=>p+1)}>Next →</button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
