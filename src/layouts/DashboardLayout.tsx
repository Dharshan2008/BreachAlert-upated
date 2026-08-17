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

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r hidden md:flex flex-col bg-[#070707] z-20" style={{ borderColor: 'var(--border-color)' }}>
        <div className="p-6 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <Shield size={24} style={{ color: 'var(--accent-orange)' }} />
            <span>Breach<span className="text-secondary">Alert</span></span>
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.path} 
                to={item.path}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
                style={{ 
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
                  color: isActive ? 'white' : 'var(--text-secondary)'
                }}
              >
                <Icon size={18} style={{ color: isActive ? 'var(--accent-orange)' : 'inherit' }} />
                {item.name}
              </Link>
            );
          })}
        </div>
        
        <div className="p-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
          <button onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-secondary hover:text-white transition-colors text-left">
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 border-b flex items-center px-6" style={{ borderColor: 'var(--border-color)' }}>
          <h2 className="font-semibold text-lg">Dashboard</h2>
        </header>
        <div className="flex-1 overflow-y-auto p-6 md:p-10 relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
