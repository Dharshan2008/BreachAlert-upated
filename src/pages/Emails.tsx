import React, { useState, useEffect } from 'react';
import { Plus, Search, CheckCircle, Trash2, Mail, AlertTriangle, Shield, RefreshCw } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Emails() {
  const [emails, setEmails] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [emailStatusMessage, setEmailStatusMessage] = useState<string | null>(null);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [scanStep, setScanStep] = useState<string>('');

  useEffect(() => {
    fetchEmails();
  }, []);

  const fetchEmails = async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('monitored_emails')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEmails(data || []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch monitored emails.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      setError('Supabase is not configured.');
      return;
    }

    setIsAdding(true);
    setError(null);
    setEmailStatusMessage(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('User not authenticated');

      const response = await fetch('/api/add-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ email: newEmail.trim() })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to add email');
      }

      setEmails([result.data, ...emails]);
      setNewEmail('');
      
      if (result.emailStatus === 'sent') {
        setEmailStatusMessage('Verification email sent! Please check your inbox.');
      } else if (result.emailStatus === 'not_configured') {
        setEmailStatusMessage('Email added, but verification emails are disabled in Demo Mode.');
      } else {
        setError('Email added, but we could not deliver the verification email. Please try again later.');
      }

    } catch (err: any) {
      setError(err.message || 'Failed to add email');
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to stop monitoring this email? All associated breach history will be deleted.')) return;
    
    try {
      const { error } = await supabase.from('monitored_emails').delete().eq('id', id);
      if (error) throw error;
      setEmails(emails.filter(e => e.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete email');
    }
  };

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const handleScan = async (emailRecord: any) => {
    if (!emailRecord.verified) {
      alert('You must verify ownership of this email before scanning.');
      return;
    }

    setScanningId(emailRecord.id);
    
    try {
      setScanStep('Initializing security scan...');
      await delay(800);
      
      setScanStep('Checking breach intelligence...');
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('User not authenticated');

      const res = await fetch(`/api/check-breach?email=${encodeURIComponent(emailRecord.normalized_email)}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      
      setScanStep('Analyzing results...');
      await delay(600);
      
      if (!res.ok) {
        if (res.status === 429) throw new Error('Rate limited. Please try again later.');
        if (res.status === 404) {
          alert('Scan complete. No new breaches detected.');
          return;
        }
        throw new Error('API Error');
      }
      
      const result = await res.json();
      alert(`Scan complete. Exposure detected in ${result.breaches?.length || 0} breaches.`);
      
      // Refresh emails to update last_scanned_at
      fetchEmails();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setScanningId(null);
      setScanStep('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-8 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Monitored Emails</h1>
          <p className="text-secondary">Protect your digital identity by monitoring multiple addresses.</p>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-8 border-light relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Shield size={120} />
        </div>
        <h2 className="text-xl font-semibold mb-6 relative z-10">Add an email to monitor</h2>
        
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-error bg-error/10 text-error text-sm flex items-center gap-2">
            <AlertTriangle size={16} /> {error}
          </div>
        )}
        {emailStatusMessage && (
          <div className="mb-6 p-4 rounded-xl border border-success bg-success/10 text-success text-sm flex items-center gap-2">
            <CheckCircle size={16} /> {emailStatusMessage}
          </div>
        )}
        
        <form onSubmit={handleAddEmail} className="flex flex-col md:flex-row gap-4 relative z-10">
          <div className="flex-1">
            <input 
              type="email" 
              className="input w-full py-3" 
              placeholder="Enter email address (e.g., personal@gmail.com)"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
              disabled={isAdding || !isSupabaseConfigured() || emails.length >= 1}
            />
          </div>
          <button type="submit" className="btn btn-accent px-8" disabled={isAdding || !isSupabaseConfigured() || emails.length >= 1}>
            {isAdding ? (
              <span className="flex items-center gap-2"><RefreshCw size={18} className="animate-spin" /> Adding...</span>
            ) : emails.length >= 1 ? (
              <span className="flex items-center gap-2">Plan Limit Reached</span>
            ) : (
              <span className="flex items-center gap-2"><Plus size={18} /> Protect Email</span>
            )}
          </button>
        </form>
        {emails.length >= 1 && (
          <p className="mt-4 text-sm text-warning">
            You have reached the limit of 1 email on the Free plan. <Link to="/dashboard/billing" className="underline hover:text-accent">Upgrade your plan</Link> (Coming Soon) to monitor more addresses.
          </p>
        )}
      </motion.div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col gap-4 animate-pulse">
            {[1,2,3].map(i => <div key={i} className="h-24 glass-card border-light"></div>)}
          </div>
        ) : emails.length === 0 ? (
          <div className="text-center p-16 border rounded-xl border-light bg-surface/50">
            <Mail size={48} className="mx-auto text-muted mb-4" />
            <h3 className="text-xl font-medium mb-2">No monitored emails</h3>
            <p className="text-secondary text-sm max-w-md mx-auto">Start protecting your digital identity by adding your first email address above.</p>
          </div>
        ) : (
          emails.map((email) => (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={email.id} className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border-light hover:border-border-color-hover">
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${email.verified ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
                  {email.verified ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
                </div>
                <div>
                  <h4 className="font-semibold text-lg">{email.email}</h4>
                  <div className="flex items-center gap-3 mt-2">
                    {email.verified ? (
                      <span className="badge badge-success">Verified</span>
                    ) : (
                      <span className="badge badge-warning">Verification Required</span>
                    )}
                    {email.verified && (
                      <span className="text-xs text-secondary border-l border-light pl-3">
                        Last scan: {email.last_scanned_at ? new Date(email.last_scanned_at).toLocaleString() : 'Never'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                {scanningId === email.id ? (
                  <button className="btn btn-primary flex-1 md:flex-none justify-center bg-surface border-light py-2" disabled>
                    <RefreshCw size={16} className="animate-spin text-accent" />
                    <span className="text-accent">{scanStep}</span>
                  </button>
                ) : (
                  <button 
                    onClick={() => handleScan(email)}
                    className="btn btn-secondary flex-1 md:flex-none justify-center py-2"
                    disabled={!email.verified}
                  >
                    <Search size={16} />
                    Scan Now
                  </button>
                )}
                <button 
                  onClick={() => handleDelete(email.id)}
                  className="btn btn-danger px-3 py-2"
                  title="Remove email"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
