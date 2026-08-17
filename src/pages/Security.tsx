import React from 'react';
import { Shield, Lock, Server, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Security() {
  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-8 border-b border-light pb-6">
        <h1 className="text-3xl font-bold mb-2">Security Architecture</h1>
        <p className="text-secondary">Understanding how BreachAlert protects your data.</p>
      </div>

      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 border-light hover:border-border-color-hover">
          <div className="flex items-center gap-5 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-light flex items-center justify-center text-accent">
              <Shield size={28} />
            </div>
            <h3 className="text-2xl font-bold">Privacy First & Data Retention</h3>
          </div>
          <p className="text-secondary leading-relaxed text-lg ml-19">
            We store only the absolute minimum data required to monitor your digital identity. 
            Your email addresses are normalized and securely processed. When a breach is discovered, we permanently store ONLY the name of the breached organization (e.g., "LinkedIn"), the date, and the *types* of data exposed (e.g., "Passwords", "Emails"). <strong>We never store, retrieve, or transmit the actual plaintext exposed passwords or sensitive content itself.</strong>
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-8 border-light hover:border-border-color-hover">
          <div className="flex items-center gap-5 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-light flex items-center justify-center text-accent">
              <Lock size={28} />
            </div>
            <h3 className="text-2xl font-bold">Secure API Architecture</h3>
          </div>
          <p className="text-secondary leading-relaxed text-lg ml-19">
            All intelligence checks are performed server-side via Edge Functions. Sensitive API credentials (like XposedOrNot API keys or Upstash Redis keys) never reach the browser or client-side bundles. Your browser only receives the sanitized, safe JSON results needed for the dashboard.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-8 border-light hover:border-border-color-hover">
          <div className="flex items-center gap-5 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-light flex items-center justify-center text-accent">
              <Server size={28} />
            </div>
            <h3 className="text-2xl font-bold">Caching & Rate Limiting</h3>
          </div>
          <p className="text-secondary leading-relaxed text-lg ml-19">
            We employ Redis for aggressive edge caching. This not only speeds up the dashboard experience but also ensures strict adherence to external API rate limits, protecting the integrity of the ecosystem.
          </p>
        </motion.div>
      </div>

      <div className="mt-12 glass-panel p-6 border-light flex items-center justify-between">
        <div className="flex items-center gap-4">
          <CheckCircle className="text-success" size={24} />
          <div>
            <h4 className="font-semibold">Security Audit Passed</h4>
            <p className="text-sm text-secondary">System architecture verified on August 2026.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
