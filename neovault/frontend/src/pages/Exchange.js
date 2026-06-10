import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import './Exchange.css';

const RATES = { USD:1, EUR:0.92, GBP:0.79, JPY:154.2, CAD:1.37, AUD:1.54, NGN:1520, GHS:14.8, ZAR:18.6 };
const FLAGS = { USD:'🇺🇸', EUR:'🇪🇺', GBP:'🇬🇧', JPY:'🇯🇵', CAD:'🇨🇦', AUD:'🇦🇺', NGN:'🇳🇬', GHS:'🇬🇭', ZAR:'🇿🇦' };
const NAMES = { USD:'US Dollar', EUR:'Euro', GBP:'British Pound', JPY:'Japanese Yen', CAD:'Canadian Dollar', AUD:'Australian Dollar', NGN:'Nigerian Naira', GHS:'Ghanaian Cedi', ZAR:'South African Rand' };

export default function Exchange() {
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');
  const [amount, setAmount] = useState('100');
  const [swapped, setSwapped] = useState(false);

  const rate = RATES[to] / RATES[from];
  const converted = (parseFloat(amount||0) * rate).toFixed(2);
  const fee = (parseFloat(amount||0) * 0.005).toFixed(2);

  const swap = () => { setFrom(to); setTo(from); setSwapped(!swapped); };

  const PAIRS = [['USD','EUR'],['USD','GBP'],['USD','NGN'],['GBP','EUR'],['USD','JPY'],['EUR','GHS']];

  return (
    <div className="app-shell" data-testid="exchange-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header"><h1>Currency Exchange</h1><p>Real-time rates · Low fees · Instant conversion</p></div>

        <div className="exchange-layout stagger">
          {/* Converter */}
          <div className="card exchange-card">
            <p className="section-label">Convert Currency</p>
            <div className="exchange-input-group">
              <div className="exchange-field">
                <label>You Send</label>
                <div className="ex-input-wrap">
                  <select value={from} onChange={e=>setFrom(e.target.value)} className="ex-currency-select" data-testid="from-currency">
                    {Object.keys(RATES).map(c=><option key={c} value={c}>{FLAGS[c]} {c}</option>)}
                  </select>
                  <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} className="ex-amount-input" data-testid="exchange-amount" placeholder="0.00" />
                </div>
                <p className="ex-name">{NAMES[from]}</p>
              </div>

              <button className="swap-btn" onClick={swap} data-testid="swap-btn" title="Swap currencies">
                <span style={{transform:swapped?'rotate(180deg)':'rotate(0deg)',display:'block',transition:'transform 0.3s'}}>⇄</span>
              </button>

              <div className="exchange-field">
                <label>You Receive</label>
                <div className="ex-input-wrap">
                  <select value={to} onChange={e=>setTo(e.target.value)} className="ex-currency-select" data-testid="to-currency">
                    {Object.keys(RATES).map(c=><option key={c} value={c}>{FLAGS[c]} {c}</option>)}
                  </select>
                  <input type="number" value={converted} readOnly className="ex-amount-input" style={{background:'var(--off-white)',color:'var(--green)'}} data-testid="converted-amount" />
                </div>
                <p className="ex-name">{NAMES[to]}</p>
              </div>
            </div>

            <div className="rate-display">
              <div className="rate-row"><span>Exchange Rate</span><strong>1 {from} = {rate.toFixed(4)} {to}</strong></div>
              <div className="rate-row"><span>Transfer Fee (0.5%)</span><strong>{FLAGS['USD']} ${fee}</strong></div>
              <div className="rate-row"><span>Total Cost</span><strong>${(parseFloat(amount||0)+parseFloat(fee)).toFixed(2)}</strong></div>
            </div>

            <button className="btn btn-green" style={{width:'100%',padding:'14px'}} data-testid="exchange-submit">
              Convert {FLAGS[from]} → {FLAGS[to]}
            </button>
            <p style={{textAlign:'center',fontSize:'0.75rem',color:'var(--text-4)',marginTop:10}}>Rates updated every 60 seconds · Powered by NeoVault FX</p>
          </div>

          {/* Live rates panel */}
          <div className="card">
            <p className="section-label">Live Market Rates (vs USD)</p>
            <div className="rates-list">
              {Object.entries(RATES).filter(([c])=>c!=='USD').map(([c,r])=>(
                <div key={c} className="rate-item" data-testid={`rate-${c}`}>
                  <span className="rate-flag">{FLAGS[c]}</span>
                  <div className="rate-info"><p className="rate-pair">USD/{c}</p><p className="rate-full-name">{NAMES[c]}</p></div>
                  <span className="rate-value">{r.toFixed(4)}</span>
                  <span className={`rate-change ${Math.random()>0.5?'up':'down'}`}>{Math.random()>0.5?'↑':'↓'} {(Math.random()*0.5).toFixed(2)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
