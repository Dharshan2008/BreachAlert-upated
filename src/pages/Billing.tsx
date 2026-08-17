import React from 'react';
import { CreditCard, Check } from 'lucide-react';

export default function Billing() {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-10 text-center md:text-left">
        <h1 className="text-3xl font-bold mb-2">Billing & Plans</h1>
        <p className="text-secondary">Manage your subscription and monitoring limits.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Free Plan */}
        <div className="glass-card p-6 flex flex-col relative" style={{ borderColor: 'var(--accent-orange)' }}>
          <div className="absolute top-0 right-6 transform -translate-y-1/2 bg-accent-orange text-white text-xs font-bold px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--accent-orange)' }}>
            Current Plan
          </div>
          <h3 className="text-xl font-bold mb-2">Free</h3>
          <p className="text-3xl font-bold mb-6">₹0<span className="text-sm font-normal text-secondary">/month</span></p>
          <ul className="space-y-3 mb-8 flex-1">
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> 1 monitored email</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> Manual scans</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> Breach timeline</li>
          </ul>
          <button className="btn btn-secondary w-full opacity-50 cursor-not-allowed">Active</button>
        </div>

        {/* Family Plan */}
        <div className="glass-card p-6 flex flex-col relative opacity-70">
          <h3 className="text-xl font-bold mb-2">Family</h3>
          <p className="text-3xl font-bold mb-6">₹299<span className="text-sm font-normal text-secondary">/month</span></p>
          <ul className="space-y-3 mb-8 flex-1">
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> 5 monitored emails</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> Automated daily scans</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> Email & SMS alerts</li>
          </ul>
          <button className="btn btn-primary w-full opacity-50 cursor-not-allowed" style={{ backgroundColor: 'var(--text-muted)' }}>Coming Soon</button>
        </div>

        {/* Pro Plan */}
        <div className="glass-card p-6 flex flex-col relative opacity-70">
          <h3 className="text-xl font-bold mb-2">Professional</h3>
          <p className="text-3xl font-bold mb-6">₹799<span className="text-sm font-normal text-secondary">/month</span></p>
          <ul className="space-y-3 mb-8 flex-1">
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> 10 monitored emails</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> Priority scanning</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={16} className="text-green-500" /> Advanced security insights</li>
          </ul>
          <button className="btn btn-primary w-full opacity-50 cursor-not-allowed" style={{ backgroundColor: 'var(--text-muted)' }}>Coming Soon</button>
        </div>
      </div>
    </div>
  );
}
