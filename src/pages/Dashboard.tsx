import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, AlertTriangle, CheckCircle, Clock, ArrowRight, Bell, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function Dashboard() {
  const [stats, setStats] = useState({ score: 100, emails: 0, breaches: 0, lastScan: 'Never' });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch emails
        const { data: allEmails } = await supabase.from('monitored_emails').select('*').eq('user_id', user.id);
        const emails = allEmails ? allEmails.filter(e => e.verified) : [];
        const unverifiedCount = allEmails ? allEmails.length - emails.length : 0;
        
        // Fetch breaches
        let totalBreaches = 0;
        let lowestScore = 100;
        const activities: any[] = [];

        if (emails && emails.length > 0) {
          const emailIds = emails.map(e => e.id);
          const { data: breaches } = await supabase.from('breach_events').select('*').in('monitored_email_id', emailIds);
          
          if (breaches) {
            totalBreaches = breaches.length;
            
            // Calculate Risk Score
            if (totalBreaches > 0) {
              const riskMap: Record<string, number> = { 'Low': 10, 'Medium': 20, 'High': 30, 'Critical': 40 };
              const maxPenalty = Math.max(...breaches.map(b => riskMap[b.risk_level] || 0));
              lowestScore = Math.max(0, 100 - maxPenalty);
            }

            // Map recent activity
            activities.push(...breaches.map(b => ({
              id: b.id,
              title: `New breach detected: ${b.breach_name}`,
              date: new Date(b.detected_at).toLocaleDateString(),
              risk: b.risk_level
            })));
          }
        }

        setStats({
          score: lowestScore,
          emails: emails?.length || 0,
          breaches: totalBreaches,
          lastScan: emails?.length && emails[0].last_scanned_at ? new Date(emails[0].last_scanned_at).toLocaleDateString() : 'Never'
        });
        
        setRecentActivity(activities.slice(0, 3));

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto flex flex-col gap-6 animate-pulse">
        <div className="h-40 bg-surface rounded-xl border border-light"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-surface rounded-xl border border-light"></div>)}
        </div>
        <div className="h-64 bg-surface rounded-xl border border-light mt-6"></div>
      </div>
    );
  }

  // Determine Dynamic Security Status Hero
  let statusHero = {
    title: 'Your monitored accounts are secure',
    subtitle: 'No new exposure detected across your email addresses.',
    color: 'var(--status-success)',
    bgClass: 'bg-green-500/10',
    borderClass: 'border-green-500/20',
    icon: <CheckCircle size={32} className="text-success" />
  };

  if (stats.breaches > 0 && stats.score > 40) {
    statusHero = {
      title: 'Potential exposure detected',
      subtitle: `${stats.breaches} breach${stats.breaches === 1 ? '' : 'es'} require your attention.`,
      color: 'var(--status-warning)',
      bgClass: 'bg-yellow-500/10',
      borderClass: 'border-yellow-500/20',
      icon: <AlertTriangle size={32} className="text-warning" />
    };
  } else if (stats.score <= 40) {
    statusHero = {
      title: 'Critical exposure detected',
      subtitle: 'Highly sensitive information found in known breaches. Immediate action required.',
      color: 'var(--status-error)',
      bgClass: 'bg-red-500/10',
      borderClass: 'border-red-500/20',
      icon: <Shield size={32} className="text-error" />
    };
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8 pb-12">
      
      {/* Dynamic Security Status Hero Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-card p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden`}
        style={{ borderColor: statusHero.color }}
      >
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ background: `radial-gradient(circle at 100% 50%, ${statusHero.color}, transparent 50%)` }}></div>
        
        <div className="flex items-center gap-6 relative z-10">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border ${statusHero.borderClass} ${statusHero.bgClass}`}>
            {statusHero.icon}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">{statusHero.title}</h1>
            <p className="text-secondary">{statusHero.subtitle}</p>
          </div>
        </div>

        {stats.emails === 0 ? (
          <Link to="/dashboard/emails" className="btn btn-accent whitespace-nowrap relative z-10">
            Add Your First Email
          </Link>
        ) : stats.breaches > 0 ? (
          <Link to="/dashboard/breaches" className="btn btn-primary whitespace-nowrap relative z-10 bg-white text-black hover:bg-gray-200">
            Review Breaches
          </Link>
        ) : (
          <Link to="/dashboard/emails" className="btn btn-secondary whitespace-nowrap relative z-10 border-light">
            Manage Emails
          </Link>
        )}
      </motion.div>

      {/* Security Overview Statistics */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-primary">Security Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 border-light relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Shield size={64} />
            </div>
            <p className="text-sm font-medium text-secondary mb-2">Risk Score</p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold" style={{ color: statusHero.color }}>{stats.score}</p>
              <span className="text-sm text-secondary mb-1">/ 100</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6 border-light relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Mail size={64} />
            </div>
            <p className="text-sm font-medium text-secondary mb-2">Monitored Emails</p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold">{stats.emails}</p>
              <span className="text-sm text-secondary mb-1">/ 5 active</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6 border-light relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <AlertTriangle size={64} />
            </div>
            <p className="text-sm font-medium text-secondary mb-2">Breaches Detected</p>
            <p className="text-4xl font-bold" style={{ color: stats.breaches > 0 ? 'var(--status-error)' : 'var(--text-primary)' }}>{stats.breaches}</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6 border-light relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Clock size={64} />
            </div>
            <p className="text-sm font-medium text-secondary mb-2">Last Scan</p>
            <p className="text-xl font-bold mt-2">{stats.lastScan}</p>
          </motion.div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-primary">Recent Activity</h3>
          <Link to="/dashboard/breaches" className="text-sm font-medium text-accent hover:underline flex items-center gap-1">
            View full timeline <ArrowRight size={14} />
          </Link>
        </div>
        
        <div className="glass-card border-light overflow-hidden">
          {recentActivity.length > 0 ? (
            <div className="divide-y" style={{ borderTopWidth: 0, borderBottomWidth: 0, borderColor: 'var(--border-color)' }}>
              {recentActivity.map((act) => (
                <div key={act.id} className="p-6 flex items-start gap-5 hover:bg-surface transition-colors">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-red-500/10 text-red-500 border border-red-500/20 flex-shrink-0">
                    <AlertTriangle size={18} />
                  </div>
                  <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-semibold text-primary">{act.title}</h4>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-secondary">{act.date}</span>
                        <span className="badge badge-error py-0 text-[10px]">{act.risk} Risk</span>
                      </div>
                    </div>
                    <Link to="/dashboard/breaches" className="btn btn-secondary py-1.5 px-3 text-xs">View Details</Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12">
              <div className="w-16 h-16 rounded-full bg-surface border border-light flex items-center justify-center mx-auto mb-4 text-secondary">
                <Bell size={24} />
              </div>
              <h4 className="text-lg font-semibold mb-2">No recent security events</h4>
              <p className="text-secondary text-sm mb-6 max-w-md mx-auto">Your monitored accounts have not appeared in any new data breaches recently.</p>
              {stats.emails === 0 && (
                <Link to="/dashboard/emails" className="btn btn-accent">Add Email to Monitor</Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
