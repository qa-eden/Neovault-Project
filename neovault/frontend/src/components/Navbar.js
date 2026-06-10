import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const NAV = [
  { section: 'Main' },
  { to: '/dashboard',  icon: '🏠', label: 'Dashboard',       testId: 'nav-dashboard' },
  { to: '/analytics',  icon: '📊', label: 'Analytics',        testId: 'nav-analytics' },
  { to: '/transfer',   icon: '↑↓', label: 'Transfer',         testId: 'nav-transfer' },
  { section: 'Money' },
  { to: '/cards',      icon: '💳', label: 'Cards',            testId: 'nav-cards' },
  { to: '/savings',    icon: '🎯', label: 'Savings Goals',    testId: 'nav-savings' },
  { to: '/loans',      icon: '🏦', label: 'Loans & Credit',   testId: 'nav-loans' },
  { section: 'Payments' },
  { to: '/bills',      icon: '📋', label: 'Bill Payments',    testId: 'nav-bills' },
  { to: '/exchange',   icon: '💱', label: 'Currency Exchange',testId: 'nav-exchange' },
  { section: 'Account' },
  { to: '/kyc',        icon: '✅', label: 'KYC Verification', testId: 'nav-kyc' },
  { to: '/profile',    icon: '👤', label: 'Profile & Security',testId: 'nav-profile' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    navigate('/login');
  };

  return (
    <nav className="sidebar" data-testid="sidebar-nav">
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <div className="logo-mark">N</div>
          <span className="logo-name">NeoVault</span>
        </div>
        <div className="user-card" data-testid="sidebar-user">
          <div className="user-avatar">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div className="user-name" data-testid="user-display-name">
              {user?.firstName} {user?.lastName}
            </div>
            <span className={`badge ${user?.role === 'admin' ? 'badge-blue' : 'badge-green'}`}>
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      <div className="sidebar-nav">
        {NAV.map((item, i) =>
          item.section ? (
            <div key={i} className="nav-section-label">{item.section}</div>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              data-testid={item.testId}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          )
        )}
      </div>

      <div className="sidebar-footer">
        <button
          className="logout-btn"
          data-testid="logout-btn"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? <><span className="spinner" style={{width:14,height:14}} /> Signing out…</> : '→ Sign Out'}
        </button>
      </div>
    </nav>
  );
}
