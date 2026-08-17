import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('No verification token provided in the URL.');
      return;
    }

    const verifyToken = async () => {
      try {
        const res = await fetch(`/api/verify-email?token=${encodeURIComponent(token)}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Verification failed');
        }

        setStatus('success');
        setMessage(data.message || 'Email verified successfully.');
      } catch (err: any) {
        setStatus('error');
        setMessage(err.message || 'This verification link is invalid or has expired.');
      }
    };

    verifyToken();
  }, [token]);

  return (
    <div className="max-w-md mx-auto mt-20">
      <div className="glass-card p-8 text-center flex flex-col items-center">
        {status === 'loading' && (
          <>
            <Loader2 size={48} className="animate-spin text-accent-orange mb-4" style={{ color: 'var(--accent-orange)' }} />
            <h2 className="text-2xl font-bold mb-2">Verifying Email</h2>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center mb-4">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Verification Complete</h2>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mb-4">
              <AlertTriangle size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Verification Failed</h2>
          </>
        )}

        <p className="text-secondary mb-8">{message}</p>

        {(status === 'success' || status === 'error') && (
          <button 
            onClick={() => navigate('/dashboard/emails')}
            className="btn btn-primary w-full"
          >
            Return to Monitored Emails
          </button>
        )}
      </div>
    </div>
  );
}
