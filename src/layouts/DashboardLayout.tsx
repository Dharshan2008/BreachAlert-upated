import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Shield, LayoutDashboard, Mail, Activity, AlertTriangle, Settings, CreditCard, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
    navigate('/login');
  };

  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Monitored Emails', path: '/dashboard/emails', icon: Mail },
    { name: 'Breach Timeline', path: '/dashboard/breaches', icon: Activity },
    { name: 'Alerts', path: '/dashboard/alerts', icon: AlertTriangle },
    { name: 'Security', path: '/dashboard/security', icon: Shield },
    { name: 'Billing', path: '/dashboard/billing', icon: CreditCard },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  const currentRouteName = navItems.find(item => item.path === location.pathname)?.name || 'Dashboard';

  return (
    <div className="flex min-h-screen bg-main relative overflow-hidden">
      {/* Background Radar Effect */}
      <div className="bg-radar opacity-50"></div>

      {/* Sidebar */}
      <aside className="w-64 border-r hidden md:flex flex-col bg-main z-20 relative border-light">
        <div className="p-6 border-b border-light flex items-center h-20">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <Shield size={24} className="text-accent" />
            <span>Breach<span className="text-secondary">Alert</span></span>
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-2">
          <p className="text-xs font-semibold text-secondary uppercase tracking-widest px-3 mb-2">Menu</p>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.path} 
                to={item.path}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group"
                style={{ 
                  backgroundColor: isActive ? 'rgba(14, 165, 233, 0.1)' : 'transparent',
                  color: isActive ? 'white' : 'var(--text-secondary)',
                  border: isActive ? '1px solid rgba(14, 165, 233, 0.2)' : '1px solid transparent'
                }}
              >
                <Icon size={18} style={{ color: isActive ? 'var(--accent-primary)' : 'inherit' }} className="group-hover:text-white transition-colors" />
                {item.name}
              </Link>
            );
          })}
        </div>
        
        <div className="p-4 border-t border-light">
          <button onClick={handleSignOut} className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-secondary hover:text-white hover:bg-surface border border-transparent hover:border-light transition-all text-left">
            <LogOut size={18} className="text-muted" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        <header className="h-20 border-b border-light flex items-center justify-between px-8 bg-main/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <h2 className="font-semibold text-lg">{currentRouteName}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-light bg-surface text-xs font-medium">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
              <span className="text-secondary">System Online</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-surface border border-light flex items-center justify-center text-secondary">
              <span className="font-bold text-sm">US</span>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6 md:p-10 relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
