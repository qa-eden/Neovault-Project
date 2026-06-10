import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import './Savings.css';

const fmt = (n) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);

const GOALS = [
  { id:1, name:'Emergency Fund', icon:'🛡️', target:10000, saved:6800, deadline:'Dec 2025', color:'#00B67A' },
  { id:2, name:'Vacation to Japan', icon:'✈️', target:4500, saved:1820, deadline:'Mar 2026', color:'#2563EB' },
  { id:3, name:'New Laptop', icon:'💻', target:1800, saved:1800, deadline:'Done!', color:'#7C3AED' },
  { id:4, name:'House Down Payment', icon:'🏡', target:50000, saved:12000, deadline:'Jun 2027', color:'#F59E0B' },
];

export default function Savings() {
  const [goals, setGoals] = useState(GOALS);
  const [showModal, setShowModal] = useState(false);
  const [newGoal, setNewGoal] = useState({name:'',target:'',deadline:''});

  const totalSaved  = goals.reduce((s,g) => s+g.saved, 0);
  const totalTarget = goals.reduce((s,g) => s+g.target, 0);

  const addGoal = (e) => {
    e.preventDefault();
    setGoals(g => [...g, { id: Date.now(), name:newGoal.name, icon:'🎯', target:parseFloat(newGoal.target), saved:0, deadline:newGoal.deadline, color:'#0D1117' }]);
    setShowModal(false);
    setNewGoal({name:'',target:'',deadline:''});
  };

  return (
    <div className="app-shell" data-testid="savings-page">
      <Navbar />
      <main className="page-body">
        <div className="page-header" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:12}}>
          <div><h1>Savings Goals</h1><p>Track your progress towards what matters most</p></div>
          <button className="btn btn-green btn-sm" onClick={()=>setShowModal(true)} data-testid="add-goal-btn">+ New Goal</button>
        </div>

        {/* Summary */}
        <div className="savings-summary card stagger" style={{marginBottom:28}}>
          <div className="ss-item">
            <p className="kpi-label">Total Saved</p>
            <p className="kpi-val text-green">{fmt(totalSaved)}</p>
          </div>
          <div className="ss-divider" />
          <div className="ss-item">
            <p className="kpi-label">Total Target</p>
            <p className="kpi-val">{fmt(totalTarget)}</p>
          </div>
          <div className="ss-divider" />
          <div className="ss-item">
            <p className="kpi-label">Remaining</p>
            <p className="kpi-val text-red">{fmt(totalTarget - totalSaved)}</p>
          </div>
          <div className="ss-divider" />
          <div className="ss-item">
            <p className="kpi-label">Overall Progress</p>
            <p className="kpi-val">{Math.round(totalSaved/totalTarget*100)}%</p>
          </div>
        </div>

        {/* Goals grid */}
        <div className="goals-grid stagger" data-testid="goals-list">
          {goals.map(g => {
            const pct = Math.min(Math.round(g.saved/g.target*100),100);
            const done = pct === 100;
            return (
              <div key={g.id} className={`goal-card card card-hover ${done?'done':''}`} data-testid={`goal-${g.id}`}>
                <div className="goal-card-top">
                  <div className="goal-icon" style={{background:g.color+'18',color:g.color}}>{g.icon}</div>
                  {done && <span className="badge badge-green">✓ Complete</span>}
                </div>
                <h3 className="goal-name">{g.name}</h3>
                <p className="goal-deadline">🗓 {g.deadline}</p>
                <div className="goal-amounts">
                  <span className="goal-saved" style={{color:g.color}}>{fmt(g.saved)}</span>
                  <span className="goal-target"> / {fmt(g.target)}</span>
                </div>
                <div className="goal-bar-track">
                  <div className="goal-bar-fill" style={{width:`${pct}%`,background:g.color}} />
                </div>
                <div className="goal-bar-labels">
                  <span className="goal-pct" style={{color:g.color}}>{pct}%</span>
                  <span className="goal-remaining">{fmt(g.target-g.saved)} to go</span>
                </div>
                {!done && (
                  <button className="btn btn-ghost btn-sm" style={{width:'100%',marginTop:14}} data-testid={`add-funds-${g.id}`}>
                    + Add Funds
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={()=>setShowModal(false)}>
            <div className="modal-box card scale-in" onClick={e=>e.stopPropagation()} data-testid="new-goal-modal">
              <h2 className="modal-title">New Savings Goal</h2>
              <form onSubmit={addGoal}>
                <div className="form-group"><label>Goal Name</label><input data-testid="goal-name-input" placeholder="e.g. Dream Vacation" value={newGoal.name} onChange={e=>setNewGoal({...newGoal,name:e.target.value})} required /></div>
                <div className="form-group"><label>Target Amount ($)</label><input data-testid="goal-target-input" type="number" placeholder="5000" value={newGoal.target} onChange={e=>setNewGoal({...newGoal,target:e.target.value})} required /></div>
                <div className="form-group"><label>Target Date</label><input data-testid="goal-deadline-input" type="date" value={newGoal.deadline} onChange={e=>setNewGoal({...newGoal,deadline:e.target.value})} required /></div>
                <div style={{display:'flex',gap:10}}>
                  <button type="button" className="btn btn-ghost" style={{flex:1}} onClick={()=>setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{flex:1}} data-testid="create-goal-btn">Create Goal</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
