import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Settings() {
  const [email, setEmail] = useState('');
  const [created, setCreated] = useState('');

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setEmail(user.email || '');
        setCreated(new Date(user.created_at).toLocaleDateString());
      }
    }
    loadUser();
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Account Settings</h1>
        <p className="text-secondary">Manage your profile and preferences.</p>
      </div>

      <div className="glass-card p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-secondary">Account Email</label>
            <input type="email" className="input bg-opacity-30 cursor-not-allowed" value={email} disabled />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-secondary">Account Created</label>
            <input type="text" className="input bg-opacity-30 cursor-not-allowed" value={created} disabled />
          </div>
        </div>
      </div>
    </div>
  );
}

