import React from 'react';
import { Shield, Lock, Server } from 'lucide-react';

export default function Security() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Security Architecture</h1>
        <p className="text-secondary">Understanding how BreachAlert protects your data.</p>
      </div>

      <div className="space-y-6">
        <div className="glass-card p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-accent-orange">
              <Shield size={24} style={{ color: 'var(--accent-orange)' }} />
            </div>
            <h3 className="text-xl font-semibold">Privacy First</h3>
          </div>
          <p className="text-secondary leading-relaxed">
            We store only the absolute minimum data required to monitor your digital identity. 
            Your email addresses are normalized and securely processed. We do not store raw breach responses from external APIs permanently, ensuring that your data footprint remains minimal.
          </p>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-accent-orange">
              <Lock size={24} style={{ color: 'var(--accent-orange)' }} />
            </div>
            <h3 className="text-xl font-semibold">Secure API Architecture</h3>
          </div>
          <p className="text-secondary leading-relaxed">
            All intelligence checks are performed server-side via Netlify Functions. Sensitive API credentials (like XposedOrNot API keys or Upstash Redis keys) never reach the browser or client-side bundles. Your browser only receives the sanitized, safe JSON results needed for the dashboard.
          </p>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-accent-orange">
              <Server size={24} style={{ color: 'var(--accent-orange)' }} />
            </div>
            <h3 className="text-xl font-semibold">Caching & Rate Limiting</h3>
          </div>
          <p className="text-secondary leading-relaxed">
            We employ Upstash Redis for aggressive edge caching. This not only speeds up the dashboard experience but also ensures strict adherence to external API rate limits.
          </p>
        </div>
      </div>
    </div>
  );
}
