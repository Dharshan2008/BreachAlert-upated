import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';
import Emails from './pages/Emails';
import Breaches from './pages/Breaches';
import Alerts from './pages/Alerts';
import Security from './pages/Security';
import Billing from './pages/Billing';
import Settings from './pages/Settings';
import VerifyEmail from './pages/VerifyEmail';

import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <div className="bg-grid">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Auth type="login" />} />
          <Route path="/signup" element={<Auth type="signup" />} />
          <Route path="/verify" element={<VerifyEmail />} />
          
          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="emails" element={<Emails />} />
            <Route path="breaches" element={<Breaches />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="security" element={<Security />} />
            <Route path="billing" element={<Billing />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
