import React from 'react';
import { CreditCard, Check } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Billing() {
  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="mb-10 text-center md:text-left border-b border-light pb-6">
        <h1 className="text-3xl font-bold mb-2">Billing & Plans</h1>
        <p className="text-secondary">Manage your subscription and monitoring limits.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Free Plan */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 flex flex-col relative border-light">
          <div className="absolute top-0 right-6 transform -translate-y-1/2 bg-surface text-secondary border border-light text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest">
            Current Plan
          </div>
          <h3 className="text-2xl font-bold mb-2">Free</h3>
          <p className="text-4xl font-bold mb-8">₹0<span className="text-lg font-normal text-secondary">/mo</span></p>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-success" /> 1 monitored email</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-success" /> Manual scans</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-success" /> Breach timeline</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-success" /> Standard support</li>
          </ul>
          <button className="btn btn-secondary w-full cursor-default py-3">Active Plan</button>
        </motion.div>

        {/* Family Plan */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-8 flex flex-col relative border-accent shadow-[0_0_25px_rgba(14,165,233,0.1)]">
          <div className="absolute top-0 right-6 transform -translate-y-1/2 bg-accent text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
            Recommended
          </div>
          <h3 className="text-2xl font-bold mb-2">Family</h3>
          <p className="text-4xl font-bold mb-8">₹299<span className="text-lg font-normal text-secondary">/mo</span></p>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-accent" /> 5 monitored emails</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-accent" /> Automated daily scans</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-accent" /> Priority email alerts</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-accent" /> Priority support</li>
          </ul>
          <button className="btn btn-accent w-full py-3 opacity-50 cursor-not-allowed">Coming Soon</button>
        </motion.div>

        {/* Pro Plan */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-8 flex flex-col relative border-light opacity-80 hover:opacity-100 transition-opacity">
          <h3 className="text-2xl font-bold mb-2">Professional</h3>
          <p className="text-4xl font-bold mb-8">₹799<span className="text-lg font-normal text-secondary">/mo</span></p>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-secondary" /> Unlimited emails</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-secondary" /> Real-time scanning</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-secondary" /> SMS & webhook alerts</li>
            <li className="flex items-center gap-3 text-sm text-secondary"><Check size={18} className="text-secondary" /> Enterprise support</li>
          </ul>
          <button className="btn bg-surface text-secondary border-light w-full py-3 cursor-not-allowed">Coming Soon</button>
        </motion.div>
      </div>

      <div className="mt-12 glass-panel p-6 border-light flex items-center justify-between">
        <div className="flex items-center gap-4">
          <CreditCard className="text-secondary" size={24} />
          <div>
            <h4 className="font-semibold">Payment Methods</h4>
            <p className="text-sm text-secondary">Manage your saved credit cards and billing information.</p>
          </div>
        </div>
        <button className="btn btn-secondary border-light text-sm" disabled>Manage Billing</button>
      </div>
    </div>
  );
}
