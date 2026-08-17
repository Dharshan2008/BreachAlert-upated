import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertTriangle, ShieldCheck, Search, Database, Lock, User, Calendar, CreditCard, MapPin, Mail, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Link } from 'react-router-dom';

export default function Breaches() {
  const [breaches, setBreaches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBreach, setSelectedBreach] = useState<string | null>(null);

  useEffect(() => {
    fetchBreaches();
  }, []);

  const fetchBreaches = async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: emails } = await supabase.from('monitored_emails').select('id, email').eq('user_id', user.id);
      
      if (!emails || emails.length === 0) {
        setBreaches([]);
        setLoading(false);
        return;
      }

      const emailIds = emails.map(e => e.id);
      const emailMap: Record<string, string> = emails.reduce((acc, curr) => ({ ...acc, [curr.id]: curr.email }), {});

      const { data: breachData, error } = await supabase
        .from('breach_events')
        .select('*')
        .in('monitored_email_id', emailIds)
        .order('breach_date', { ascending: false });

      if (error) throw error;
      
      // Map email addresses onto the breach events
      const mappedBreaches = (breachData || []).map(b => ({
        ...b,
        email: emailMap[b.monitored_email_id],
        exposed: b.data_classes || []
      }));
      
      setBreaches(mappedBreaches);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch breach history.');
    } finally {
      setLoading(false);
    }
  };

  const getDataTypeIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('password') || t.includes('credential')) return <Lock size={14} />;
    if (t.includes('email')) return <Mail size={14} />;
    if (t.includes('name') || t.includes('username')) return <User size={14} />;
    if (t.includes('date of birth') || t.includes('dob')) return <Calendar size={14} />;
    if (t.includes('credit') || t.includes('card') || t.includes('bank')) return <CreditCard size={14} />;
    if (t.includes('address') || t.includes('location')) return <MapPin size={14} />;
    if (t.includes('phone')) return <Phone size={14} />;
    return <Database size={14} />;
  };

  const filteredBreaches = breaches.filter(b => 
    b.breach_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-light pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Breach Timeline</h1>
          <p className="text-secondary">A chronological view of exposures linked to your monitored emails.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" />
          <input 
            type="text" 
            placeholder="Search organizations or emails..." 
            className="input pl-12 py-3 bg-surface border-light w-full" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-6 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-40 glass-card border-light"></div>)}
        </div>
      ) : error ? (
        <div className="p-6 border border-error bg-error/10 text-error rounded-xl flex items-center gap-3">
          <AlertTriangle size={24} />
          {error}
        </div>
      ) : breaches.length === 0 ? (
        <div className="text-center p-16 border rounded-xl border-light bg-surface/50">
          <ShieldCheck size={48} className="mx-auto text-success mb-4" />
          <h3 className="text-xl font-medium mb-2">No breaches detected</h3>
          <p className="text-secondary max-w-md mx-auto mb-6">Your monitored emails have not been found in any known database breaches.</p>
          <Link to="/dashboard/emails" className="btn btn-secondary">Manage Emails</Link>
        </div>
      ) : (
        <div className="relative border-l-2 ml-4 md:ml-8 pl-8 md:pl-12 py-4 space-y-12 border-light">
          {filteredBreaches.length === 0 ? (
            <p className="text-secondary">No breaches match your search criteria.</p>
          ) : (
            filteredBreaches.map((breach, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                key={breach.id} 
                className="relative"
              >
                {/* Timeline Dot */}
                <div 
                  className="absolute -left-[43px] md:-left-[59px] top-1 w-5 h-5 rounded-full border-4 border-main z-10"
                  style={{ 
                    backgroundColor: breach.risk_level === 'Critical' || breach.risk_level === 'High' ? 'var(--status-error)' : 'var(--status-warning)'
                  }}
                ></div>
                
                <div className="mb-2 text-sm text-secondary font-medium uppercase tracking-wider">
                  {breach.breach_date ? new Date(breach.breach_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown Date'}
                </div>
                
                <div 
                  className={`glass-card p-6 md:p-8 cursor-pointer transition-all duration-300 ${selectedBreach === breach.id ? 'border-accent shadow-[0_0_30px_rgba(14,165,233,0.15)]' : 'border-light hover:border-border-color-hover'}`}
                  onClick={() => setSelectedBreach(selectedBreach === breach.id ? null : breach.id)}
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                      <h3 className="text-2xl font-bold mb-1 text-primary">{breach.breach_name}</h3>
                      <p className="text-sm text-secondary">Found in: <span className="text-primary font-medium">{breach.email}</span></p>
                    </div>
                    <div 
                      className="px-4 py-1.5 rounded-full text-xs font-bold border uppercase tracking-wider"
                      style={{
                        backgroundColor: breach.risk_level === 'Critical' || breach.risk_level === 'High' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                        color: breach.risk_level === 'Critical' || breach.risk_level === 'High' ? 'var(--status-error)' : 'var(--status-warning)',
                        borderColor: breach.risk_level === 'Critical' || breach.risk_level === 'High' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)'
                      }}
                    >
                      {breach.risk_level} Risk
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mt-4">
                    {breach.exposed.map((item: string) => (
                      <span key={item} className="text-xs px-3 py-1.5 rounded-md bg-surface text-secondary border border-light flex items-center gap-2 font-medium">
                        {getDataTypeIcon(item)}
                        {item.toUpperCase()}
                      </span>
                    ))}
                  </div>

                  <AnimatePresence>
                    {selectedBreach === breach.id && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-6 pt-6 border-t border-light overflow-hidden"
                      >
                        <h4 className="font-semibold mb-4 text-primary">Recommended Actions</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {breach.exposed.map((item: string) => item.toLowerCase()).some((i: string) => i.includes('password')) && (
                            <div className="flex gap-3 bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                              <AlertTriangle size={20} className="text-error shrink-0 mt-0.5" />
                              <div className="text-sm">
                                <p className="font-semibold text-error mb-1">Change your password</p>
                                <p className="text-secondary">Update your password for {breach.breach_name} immediately. If you reused this password, change it on other sites too.</p>
                              </div>
                            </div>
                          )}
                          
                          {breach.exposed.map((item: string) => item.toLowerCase()).some((i: string) => i.includes('phone') || i.includes('email')) && (
                            <div className="flex gap-3 bg-yellow-500/5 p-4 rounded-xl border border-yellow-500/10">
                              <ShieldAlert size={20} className="text-warning shrink-0 mt-0.5" />
                              <div className="text-sm">
                                <p className="font-semibold text-warning mb-1">Watch for Phishing</p>
                                <p className="text-secondary">Be extremely cautious of unexpected emails or SMS messages claiming to be from {breach.breach_name}.</p>
                              </div>
                            </div>
                          )}

                          {breach.exposed.map((item: string) => item.toLowerCase()).some((i: string) => i.includes('credit') || i.includes('bank')) && (
                            <div className="flex gap-3 bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                              <CreditCard size={20} className="text-error shrink-0 mt-0.5" />
                              <div className="text-sm">
                                <p className="font-semibold text-error mb-1">Monitor Financials</p>
                                <p className="text-secondary">Review your credit card statements and consider placing a fraud alert on your credit file.</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
