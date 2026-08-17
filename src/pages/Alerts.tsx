import React, { useEffect, useState } from 'react';
import { AlertTriangle, BellOff, ShieldAlert, CheckCircle, Clock } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { motion } from 'framer-motion';

export default function Alerts() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('alerts')
        .select(`
          *,
          breach_event:breach_events (
            breach_name,
            source,
            risk_level
          ),
          monitored_email:monitored_emails (
            email
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAlerts(data || []);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('alerts').update({ status: 'Read' }).eq('user_id', user.id);
      
      setAlerts(alerts.map(a => ({ ...a, status: 'Read' })));
    } catch (e) {
      console.error(e);
    }
  };

  const getAlertStyle = (type: string, riskLevel: string) => {
    if (riskLevel === 'Critical' || riskLevel === 'High') {
      return { border: 'var(--status-error)', icon: <ShieldAlert size={20} className="text-error" />, bg: 'bg-red-500/5' };
    }
    if (riskLevel === 'Medium' || riskLevel === 'Low') {
      return { border: 'var(--status-warning)', icon: <AlertTriangle size={20} className="text-warning" />, bg: 'bg-yellow-500/5' };
    }
    return { border: 'var(--accent-primary)', icon: <CheckCircle size={20} className="text-accent" />, bg: 'bg-blue-500/5' };
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-light pb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Alerts & Notifications</h1>
          <p className="text-secondary">Recent security alerts and system notifications.</p>
        </div>
        {alerts.some(a => a.status === 'Unread') && (
          <button onClick={markAllAsRead} className="text-sm font-medium text-accent hover:underline pb-1">
            Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4 animate-pulse">
             {[1,2,3].map(i => <div key={i} className="h-28 glass-card border-light"></div>)}
          </div>
        ) : alerts.length === 0 ? (
          <div className="text-center p-16 border rounded-xl border-light bg-surface/50">
            <BellOff size={48} className="mx-auto text-muted mb-4" />
            <h3 className="text-xl font-medium mb-2">No active alerts</h3>
            <p className="text-secondary text-sm max-w-sm mx-auto">We will notify you here immediately if your monitored emails appear in a data breach.</p>
          </div>
        ) : (
          alerts.map((alert, index) => {
            const riskLevel = alert.breach_event?.risk_level || 'Medium';
            const style = getAlertStyle(alert.type, riskLevel);

            return (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                key={alert.id}
                className={`glass-card p-6 border-l-4 transition-colors hover:bg-surface/80 ${alert.status === 'Unread' ? 'opacity-100' : 'opacity-70'}`}
                style={{ borderLeftColor: style.border }}
              >
                <div className="flex gap-5">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border border-light ${style.bg}`}>
                    {style.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <h4 className="font-semibold text-lg text-primary">{alert.type}</h4>
                      <div className="flex items-center gap-2">
                        {alert.status === 'Unread' && <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>}
                        <span className="text-xs text-secondary flex items-center gap-1 border border-light bg-main px-2 py-1 rounded-md">
                          <Clock size={12} />
                          {new Date(alert.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                    <p className="text-secondary text-sm">
                      Your monitored email <strong className="text-primary font-medium">{alert.monitored_email?.email}</strong> was found in a database exposure attributed to <strong className="text-primary font-medium">{alert.breach_event?.breach_name}</strong>.
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
