import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login        from './pages/Login';
import Register     from './pages/Register';
import Dashboard    from './pages/Dashboard';
import Transfer     from './pages/Transfer';
import Transactions from './pages/Transactions';
import KYC          from './pages/KYC';
import Analytics    from './pages/Analytics';
import Cards        from './pages/Cards';
import Savings      from './pages/Savings';
import Loans        from './pages/Loans';
import Bills        from './pages/Bills';
import Exchange     from './pages/Exchange';
import Profile      from './pages/Profile';

function Private({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
function Public({ children }) {
  const { user } = useAuth();
  return !user ? children : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"  element={<Navigate to="/dashboard" replace />} />
          <Route path="/login"    element={<Public><Login /></Public>} />
          <Route path="/register" element={<Public><Register /></Public>} />
          <Route path="/dashboard"            element={<Private><Dashboard /></Private>} />
          <Route path="/transfer"             element={<Private><Transfer /></Private>} />
          <Route path="/transactions/:accountId" element={<Private><Transactions /></Private>} />
          <Route path="/kyc"                  element={<Private><KYC /></Private>} />
          <Route path="/analytics"            element={<Private><Analytics /></Private>} />
          <Route path="/cards"                element={<Private><Cards /></Private>} />
          <Route path="/savings"              element={<Private><Savings /></Private>} />
          <Route path="/loans"                element={<Private><Loans /></Private>} />
          <Route path="/bills"                element={<Private><Bills /></Private>} />
          <Route path="/exchange"             element={<Private><Exchange /></Private>} />
          <Route path="/profile"              element={<Private><Profile /></Private>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
