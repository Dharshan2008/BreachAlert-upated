import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Alerts() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Alerts & Notifications</h1>
        <p className="text-secondary">Recent security alerts and system notifications.</p>
      </div>

      <div className="space-y-4">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5 border-l-4"
          style={{ borderLeftColor: 'var(--status-error)' }}
        >
          <div className="flex gap-4">
            <div className="mt-1" style={{ color: 'var(--status-error)' }}>
              <AlertTriangle size={20} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h4 className="font-semibold text-lg">High Risk: New breach detected</h4>
                <span className="text-xs text-secondary px-2 py-1 rounded bg-white/5">2 hours ago</span>
              </div>
              <p className="text-secondary text-sm">Your monitored email john@example.com appeared in: <strong className="text-white">LinkedIn</strong></p>
              <button className="text-sm font-medium mt-3" style={{ color: 'var(--accent-orange)' }}>View Breach Details</button>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5 border-l-4"
          style={{ borderLeftColor: 'var(--status-info)' }}
        >
          <div className="flex gap-4">
            <div className="mt-1 text-blue-500">
              <Info size={20} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h4 className="font-semibold text-lg">System Scan Completed</h4>
                <span className="text-xs text-secondary px-2 py-1 rounded bg-white/5">Yesterday</span>
              </div>
              <p className="text-secondary text-sm">Automated scan completed for all monitored emails. No new breaches were found.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
