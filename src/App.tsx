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
import { isSupabaseConfigured } from './lib/supabase';

// Simple Error Boundary
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean}> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: any, info: any) { console.error('App Error:', error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 text-center">
          <div className="glass-card p-8 max-w-md w-full border-red-500/30">
            <h2 className="text-xl font-bold text-red-500 mb-2">BreachAlert encountered an application error.</h2>
            <p className="text-secondary text-sm">Please refresh the page or try again later.</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 text-center bg-grid">
        <div className="glass-card p-8 max-w-md w-full border-orange-500/30">
          <h2 className="text-xl font-bold text-orange-500 mb-2">Configuration Missing</h2>
          <p className="text-secondary text-sm">
            BreachAlert requires Supabase configuration to run. 
            Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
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
    </ErrorBoundary>
  );
}

export default App;
