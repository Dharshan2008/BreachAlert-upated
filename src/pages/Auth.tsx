import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function Auth({ type }: { type: 'login' | 'signup' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isSupabaseConfigured()) {
      setError('Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (type === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        // On successful signup, they might need to confirm email, but we'll redirect to dashboard
        navigate('/dashboard');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="glow-circle" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.5 }}></div>
      
      <div className="glass-card w-full max-w-md p-8 relative z-10">
        <div className="flex flex-col items-center mb-8 text-center">
          <Shield size={32} style={{ color: 'var(--accent-orange)' }} className="mb-4" />
          <h1 className="text-2xl font-bold mb-2">
            {type === 'login' ? 'Welcome back' : 'Create an account'}
          </h1>
          <p className="text-secondary text-sm">
            {type === 'login' 
              ? 'Enter your credentials to access your account' 
              : 'Start monitoring your digital identity today'}
          </p>
        </div>

        {!isSupabaseConfigured() && (
          <div className="mb-6 p-4 rounded-xl border" style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
            <p className="text-sm font-medium" style={{ color: 'var(--status-error)' }}>Configuration Missing</p>
            <p className="text-xs mt-1 text-secondary">Supabase is not configured. Authentication will not work until environment variables are set.</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-3 rounded-lg border text-sm" style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--status-error)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-col gap-4" style={{ display: 'flex' }}>
          <div>
            <label className="block text-sm font-medium mb-1 text-secondary">Email address</label>
            <input 
              type="email" 
              className="input" 
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-secondary">Password</label>
            <input 
              type="password" 
              className="input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              minLength={6}
            />
          </div>
          
          <button type="submit" className="btn btn-primary w-full mt-4" disabled={loading}>
            {loading ? 'Processing...' : (type === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-secondary border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
          {type === 'login' ? (
            <p>Don't have an account? <Link to="/signup" className="text-white hover:underline">Sign up</Link></p>
          ) : (
            <p>Already have an account? <Link to="/login" className="text-white hover:underline">Sign in</Link></p>
          )}
        </div>
      </div>
    </div>
  );
}
