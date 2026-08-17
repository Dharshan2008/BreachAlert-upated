import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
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
        const { data: emails } = await supabase.from('monitored_emails').select('*').eq('user_id', user.id);
        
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
    return <div className="text-secondary animate-pulse">Loading dashboard...</div>;
  }

  const scoreText = stats.score === 100 ? 'Excellent' : stats.score > 70 ? 'Good' : stats.score > 40 ? 'Fair' : 'Critical';
  const scoreColor = stats.score === 100 ? 'var(--status-success)' : stats.score > 70 ? 'var(--status-warning)' : 'var(--status-error)';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Security Overview</h1>
          <p className="text-secondary">Monitor your digital exposure from one place.</p>
        </div>
        {stats.emails === 0 && (
          <Link to="/dashboard/emails" className="btn btn-primary text-sm hidden md:flex">
            Add Your First Email
          </Link>
        )}
      </div>

      <div className="grid-cols-3 mb-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 flex flex-col items-center justify-center text-center"
        >
          <p className="text-sm text-secondary mb-4">BreachAlert Risk Score</p>
          <div className="relative w-32 h-32 flex items-center justify-center mb-2">
            <svg className="w-full h-full transform -rotate-90 absolute" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border-color)" strokeWidth="8" />
              <circle cx="50" cy="50" r="45" fill="none" stroke={scoreColor} strokeWidth="8" strokeDasharray="282.7" strokeDashoffset={282.7 * (1 - stats.score / 100)} className="transition-all duration-1000 ease-out" />
            </svg>
            <span className="text-4xl font-bold">{stats.score}</span>
          </div>
          <span className="text-sm font-medium" style={{ color: scoreColor }}>{scoreText}</span>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 flex flex-col justify-between"
        >
          <div>
            <p className="text-sm text-secondary mb-1">Monitored Emails</p>
            <p className="text-4xl font-bold mt-2">{stats.emails}<span className="text-xl text-muted font-normal">/5</span></p>
          </div>
          <div className="mt-6 flex items-center gap-2 text-sm text-secondary">
            {stats.emails > 0 ? (
              <><CheckCircle size={16} style={{ color: 'var(--status-success)' }} /><span>Emails active</span></>
            ) : (
              <Link to="/dashboard/emails" className="text-accent-orange hover:underline">Setup monitoring →</Link>
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 flex flex-col justify-between"
        >
          <div>
            <p className="text-sm text-secondary mb-1">Breaches Detected</p>
            <p className="text-4xl font-bold mt-2" style={{ color: stats.breaches > 0 ? 'var(--status-error)' : 'var(--text-primary)' }}>{stats.breaches}</p>
          </div>
          <div className="mt-6 flex items-center gap-2 text-sm text-secondary">
            <Clock size={16} />
            <span>Last Scan: {stats.lastScan}</span>
          </div>
        </motion.div>
      </div>

      <div className="mt-12">
        <h3 className="text-xl font-semibold mb-6 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>Recent Activity</h3>
        <div className="space-y-4">
          {recentActivity.length > 0 ? recentActivity.map((act) => (
            <div key={act.id} className="glass-card p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center mt-1 bg-red-500/10 text-red-500">
                <AlertTriangle size={20} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="font-semibold text-lg">{act.title}</h4>
                  <span className="text-xs text-secondary">{act.date}</span>
                </div>
                <button className="text-sm font-medium mt-3 hover:underline" style={{ color: 'var(--accent-orange)' }}>View Details</button>
              </div>
            </div>
          )) : (
            <div className="text-center p-8 border rounded-xl" style={{ borderColor: 'var(--border-color)', borderStyle: 'dashed' }}>
              <p className="text-secondary mb-2">No recent security events.</p>
              {stats.emails === 0 && (
                <Link to="/dashboard/emails" className="btn btn-primary text-sm mt-2">Add Your First Email</Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
