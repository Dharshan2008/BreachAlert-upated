import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, ShieldCheck, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Breaches() {
  const [breaches] = useState([
    {
      id: 1,
      name: 'LinkedIn',
      date: '2026-08-17',
      risk: 'High',
      exposed: ['Password', 'Email', 'Profile Information'],
      email: 'john@example.com'
    },
    {
      id: 2,
      name: 'Example Platform',
      date: '2026-03-12',
      risk: 'Medium',
      exposed: ['Email', 'Phone'],
      email: 'john@example.com'
    }
  ]);

  const [selectedBreach, setSelectedBreach] = useState<number | null>(null);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-end mb-8 border-b pb-6" style={{ borderColor: 'var(--border-color)' }}>
        <div>
          <h1 className="text-3xl font-bold mb-2">Breach Timeline</h1>
          <p className="text-secondary">A chronological view of exposures linked to your monitored emails.</p>
        </div>
        <div className="relative w-64 hidden md:block">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
          <input type="text" placeholder="Search breaches..." className="input pl-10 py-2 text-sm" />
        </div>
      </div>

      <div className="relative border-l-2 ml-4 md:ml-8 pl-8 md:pl-12 py-4 space-y-12" style={{ borderColor: 'var(--border-color)' }}>
        {breaches.map((breach, i) => (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
            key={breach.id} 
            className="relative"
          >
            {/* Timeline Dot */}
            <div 
              className="absolute -left-[42px] md:-left-[58px] top-1 w-5 h-5 rounded-full border-4 border-[#070707]"
              style={{ 
                backgroundColor: breach.risk === 'High' ? 'var(--status-error)' : 'var(--status-warning)'
              }}
            ></div>
            
            <div className="mb-2 text-sm text-secondary font-medium">{breach.date}</div>
            
            <div 
              className="glass-card p-6 cursor-pointer hover:border-gray-500 transition-colors"
              onClick={() => setSelectedBreach(selectedBreach === breach.id ? null : breach.id)}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold mb-1">{breach.name}</h3>
                  <p className="text-sm text-secondary">Found in: {breach.email}</p>
                </div>
                <div 
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: breach.risk === 'High' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    color: breach.risk === 'High' ? 'var(--status-error)' : 'var(--status-warning)'
                  }}
                >
                  {breach.risk} Risk
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-4">
                {breach.exposed.map(item => (
                  <span key={item} className="text-xs px-2 py-1 rounded bg-white/5 text-secondary border" style={{ borderColor: 'var(--border-color)' }}>
                    {item}
                  </span>
                ))}
              </div>

              {selectedBreach === breach.id && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6 pt-6 border-t"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <h4 className="font-semibold mb-3">Recommended Actions</h4>
                  <ul className="space-y-3 text-sm text-secondary">
                    {breach.exposed.includes('Password') && (
                      <li className="flex gap-3">
                        <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
                        <span>Change your password immediately and avoid reusing it anywhere else. Consider using a password manager.</span>
                      </li>
                    )}
                    {breach.exposed.includes('Phone') && (
                      <li className="flex gap-3">
                        <ShieldCheck size={16} className="text-blue-500 shrink-0 mt-0.5" />
                        <span>Be cautious of unexpected calls and SMS messages.</span>
                      </li>
                    )}
                    <li className="flex gap-3">
                      <ShieldAlert size={16} className="text-secondary shrink-0 mt-0.5" />
                      <span>Watch for phishing and impersonation attempts using the exposed profile information.</span>
                    </li>
                  </ul>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
