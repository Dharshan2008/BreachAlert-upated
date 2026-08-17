import React, { useState, useEffect } from 'react';
import { Plus, Search, ShieldAlert, CheckCircle, Trash2, Mail, AlertTriangle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function Emails() {
  const [emails, setEmails] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [emailStatusMessage, setEmailStatusMessage] = useState<string | null>(null);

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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Add unverified email with token
      const verificationToken = Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      const { data, error: insertError } = await supabase.from('monitored_emails').insert([{
        user_id: user.id,
        email: newEmail.trim(),
        normalized_email: newEmail.trim().toLowerCase(),
        verified: false,
        verification_token: verificationToken,
        verification_expires_at: expiresAt.toISOString()
      }]).select().single();

      if (insertError) {
        if (insertError.code === '23505') throw new Error('This email is already being monitored.');
        throw insertError;
      }

      setEmails([data, ...emails]);
      setNewEmail('');
      
      // We would trigger the email here (e.g. via an Edge Function trigger on insert)
      // For now, we inform the user:
      setEmailStatusMessage('Email added successfully. However, email delivery is not configured, so no verification email was actually sent.');

    } catch (err: any) {
      setError(err.message || 'Failed to add email');
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to stop monitoring this email?')) return;
    
    try {
      const { error } = await supabase.from('monitored_emails').delete().eq('id', id);
      if (error) throw error;
      setEmails(emails.filter(e => e.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete email');
    }
  };

  const handleScan = async (emailRecord: any) => {
    if (!emailRecord.verified) {
      alert('You must verify ownership of this email before scanning.');
      return;
    }

    try {
      // In a real app, this would trigger our backend endpoint which checks XposedOrNot
      const res = await fetch(`/api/check-breach?email=${encodeURIComponent(emailRecord.normalized_email)}`);
      
      if (!res.ok) {
        if (res.status === 429) throw new Error('Rate limited. Please try again later.');
        if (res.status === 404) throw new Error('No breaches found for this email.');
        throw new Error('API Error');
      }
      
      const result = await res.json();
      alert(`Scan complete. Found ${result.breaches?.length || 0} breaches.`);
      // Then we would store the breaches in Supabase
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Monitored Emails</h1>
          <p className="text-secondary">Add and manage the email addresses you want to protect.</p>
        </div>
      </div>

      <div className="glass-card p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Add New Email</h2>
        {error && (
          <div className="mb-4 p-3 rounded bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
            {error}
          </div>
        )}
        {emailStatusMessage && (
          <div className="mb-4 p-3 rounded bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-sm">
            {emailStatusMessage}
          </div>
        )}
        <form onSubmit={handleAddEmail} className="flex gap-4">
          <div className="flex-1">
            <input 
              type="email" 
              className="input w-full" 
              placeholder="Enter email address (e.g., personal@gmail.com)"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
              disabled={isAdding || !isSupabaseConfigured()}
            />
          </div>
          <button type="submit" className="btn btn-primary flex items-center gap-2" disabled={isAdding || !isSupabaseConfigured()}>
            <Plus size={18} />
            {isAdding ? 'Adding...' : 'Add Email'}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-secondary">Loading emails...</div>
        ) : emails.length === 0 ? (
          <div className="text-center p-12 border rounded-xl" style={{ borderColor: 'var(--border-color)', borderStyle: 'dashed' }}>
            <Mail size={48} className="mx-auto text-secondary mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No monitored emails yet</h3>
            <p className="text-secondary text-sm">Add your first email address above to start monitoring for breaches.</p>
          </div>
        ) : (
          emails.map((email) => (
            <div key={email.id} className="glass-card p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${email.verified ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                  {email.verified ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
                </div>
                <div>
                  <h4 className="font-semibold text-lg">{email.email}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${email.verified ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                      {email.verified ? 'Verified' : 'Unverified - Check Inbox'}
                    </span>
                    <span className="text-xs text-secondary">
                      Last scan: {email.last_scanned_at ? new Date(email.last_scanned_at).toLocaleDateString() : 'Never'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleScan(email)}
                  className="btn bg-[#2a2a2a] hover:bg-[#333] text-sm py-1.5"
                  disabled={!email.verified}
                >
                  <Search size={16} className="inline mr-2" />
                  Scan Now
                </button>
                <button 
                  onClick={() => handleDelete(email.id)}
                  className="p-2 text-secondary hover:text-red-500 transition-colors rounded-lg hover:bg-red-500/10"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
