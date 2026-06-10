import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import './Cards.css';

const CARDS = [
  { id:'card_001', type:'Virtual', name:'NeoVault Everyday', number:'•••• •••• •••• 4829', expiry:'09/27', cvv:'•••', balance:5420.75, status:'active', color:['#0D1117','#1a2332'], currency:'USD' },
  { id:'card_002', type:'Virtual', name:'NeoVault Savings',  number:'•••• •••• •••• 7741', expiry:'03/26', cvv:'•••', balance:12800.00, status:'active', color:['#00B67A','#009962'], currency:'USD' },
  { id:'card_003', type:'Virtual', name:'NeoVault Travel',   number:'•••• •••• •••• 3312', expiry:'11/25', cvv:'•••', balance:0.00, status:'frozen', color:['#7C3AED','#5b21b6'], currency:'USD' },
];

export default function Cards() {
  const [selected, setSelected] = useState(CARDS[0]);
  const [showNum, setShowNum] = useState(false);
  const [freezing, setFreezing] = useState(false);

  const fmt = (n) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);

  return (
    <div className="app-shell" data-testid="cards-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header">
          <h1>Virtual Cards</h1>
          <p>Manage your NeoVault virtual debit cards</p>
        </div>

        <div className="cards-layout stagger">
          {/* Card selector */}
          <div>
            <p className="section-label">Your Cards</p>
            <div className="card-selector">
              {CARDS.map(c => (
                <div key={c.id} className={`card-thumb ${selected.id===c.id?'active':''}`} onClick={()=>{setSelected(c);setShowNum(false);}}>
                  <div className="card-thumb-preview" style={{background:`linear-gradient(135deg,${c.color[0]},${c.color[1]})`}}>
                    <p className="ctp-name">{c.name}</p>
                    <p className="ctp-num">{c.number}</p>
                  </div>
                  <div className="card-thumb-info">
                    <p className="cti-name">{c.name}</p>
                    <span className={`badge badge-${c.status==='active'?'green':'blue'}`}>{c.status}</span>
                  </div>
                </div>
              ))}
              <button className="add-card-btn" data-testid="add-card-btn">+ Add Virtual Card</button>
            </div>
          </div>

          {/* Card detail */}
          <div>
            <p className="section-label">Card Details</p>
            {/* Physical card render */}
            <div className="card-visual" style={{background:`linear-gradient(135deg,${selected.color[0]} 0%,${selected.color[1]} 100%)`}} data-testid="card-visual">
              <div className="cv-top">
                <p className="cv-bank">NeoVault</p>
                <p className="cv-type">{selected.type}</p>
              </div>
              <div className="cv-chip">▣</div>
              <p className="cv-number" data-testid="card-number">
                {showNum ? '4829 5501 8812 4829' : selected.number}
              </p>
              <div className="cv-bottom">
                <div><p className="cv-small">Card Holder</p><p className="cv-bold">John Doe</p></div>
                <div><p className="cv-small">Expires</p><p className="cv-bold">{selected.expiry}</p></div>
                <div><p className="cv-small">CVV</p><p className="cv-bold">{showNum?'924':selected.cvv}</p></div>
              </div>
            </div>

            {/* Actions */}
            <div className="card-actions">
              <button className="card-action-btn" onClick={()=>setShowNum(!showNum)} data-testid="toggle-details-btn">
                {showNum?'🙈 Hide':'👁 Show'} Details
              </button>
              <button className={`card-action-btn ${selected.status==='frozen'?'unfreeze':''}`} data-testid="freeze-btn"
                onClick={()=>setFreezing(!freezing)}>
                {selected.status==='frozen'?'🔓 Unfreeze':'❄️ Freeze Card'}
              </button>
              <button className="card-action-btn danger" data-testid="cancel-card-btn">🗑 Cancel Card</button>
            </div>

            {/* Stats */}
            <div className="card-stats card">
              <div className="cs-row"><p className="cs-label">Available Balance</p><p className="cs-val">{fmt(selected.balance)}</p></div>
              <hr />
              <div className="cs-row"><p className="cs-label">Spent this month</p><p className="cs-val text-red">−$647.20</p></div>
              <div className="cs-row"><p className="cs-label">Monthly limit</p><p className="cs-val">$5,000.00</p></div>
              <div className="cs-row"><p className="cs-label">Status</p>
                <span className={`badge badge-${selected.status==='active'?'green':'blue'}`}>{selected.status}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
