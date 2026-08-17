import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { motion } from 'framer-motion';

export default function Auth({ type }: { type: 'login' | 'signup' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isSupabaseConfigured()) {
      setError('Supabase is not configured. Please check your environment variables.');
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
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-main">
      <div className="glow-circle" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.6 }}></div>
      <div className="bg-radar"></div>
      
      <Link to="/" className="absolute top-8 left-8 flex items-center gap-2 font-bold text-xl z-20">
        <Shield size={24} className="text-accent" />
        <span>Breach<span className="text-secondary">Alert</span></span>
      </Link>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="glass-card w-full max-w-md p-10 relative z-10"
      >
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-light flex items-center justify-center mb-6">
            <Shield size={32} className="text-accent" />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            {type === 'login' ? 'Welcome back' : 'Create an account'}
          </h1>
          <p className="text-secondary text-sm">
            {type === 'login' 
              ? 'Protect your digital identity with BreachAlert.' 
              : "You'll need to verify your email before monitoring begins."}
          </p>
        </div>

        {!isSupabaseConfigured() && (
          <div className="mb-6 p-4 rounded-xl border border-error bg-error/10">
            <p className="text-sm font-medium text-error">Configuration Missing</p>
            <p className="text-xs mt-1 text-secondary">Supabase is not configured. Authentication will not work until environment variables are set.</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl border bg-red-500/10 text-sm text-red-500 border-red-500/20">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="input-group">
            <label className="label">Email address</label>
            <input 
              type="email" 
              className="input" 
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="input-group">
            <div className="flex justify-between items-center w-full mb-1">
              <label className="label m-0">Password</label>
              {type === 'login' && <a href="#" className="text-xs text-accent hover:underline">Forgot password?</a>}
            </div>
            <input 
              type="password" 
              className="input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              minLength={6}
            />
            {type === 'signup' && password.length > 0 && (
              <div className="mt-2 text-xs flex gap-1">
                <span className="text-secondary">Strength:</span>
                <span className={password.length > 8 ? "text-success" : "text-warning"}>
                  {password.length > 8 ? "Strong" : "Weak"}
                </span>
              </div>
            )}
          </div>
          
          <button type="submit" className="btn btn-accent w-full mt-2 py-3" disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (type === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>
        
        <div className="mt-8 text-center text-sm text-secondary border-t border-light pt-6">
          {type === 'login' ? (
            <p>Don't have an account? <Link to="/signup" className="text-primary font-medium hover:text-accent transition-colors">Sign up</Link></p>
          ) : (
            <p>Already have an account? <Link to="/login" className="text-primary font-medium hover:text-accent transition-colors">Sign in</Link></p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
