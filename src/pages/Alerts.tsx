import React, { useEffect, useState } from 'react';
import { AlertTriangle, Info, BellOff } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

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
            source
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

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Alerts & Notifications</h1>
        <p className="text-secondary">Recent security alerts and system notifications.</p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-secondary">Loading alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="text-center p-12 border rounded-xl" style={{ borderColor: 'var(--border-color)', borderStyle: 'dashed' }}>
            <BellOff size={48} className="mx-auto text-secondary mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No breach alerts yet</h3>
            <p className="text-secondary text-sm">We will notify you here if your monitored emails appear in a data breach.</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div 
              key={alert.id}
              className="glass-card p-5 border-l-4"
              style={{ borderLeftColor: 'var(--status-error)' }}
            >
              <div className="flex gap-4">
                <div className="mt-1" style={{ color: 'var(--status-error)' }}>
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className="font-semibold text-lg">{alert.type}</h4>
                    <span className="text-xs text-secondary px-2 py-1 rounded bg-white/5">
                      {new Date(alert.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-secondary text-sm">
                    Your monitored email <strong className="text-white">{alert.monitored_email?.email}</strong> appeared in: <strong className="text-white">{alert.breach_event?.breach_name}</strong>
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

