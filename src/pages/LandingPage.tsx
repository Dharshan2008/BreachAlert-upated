import React from 'react';
import Navbar from '../components/Navbar';
import { Shield, Lock, Bell, Activity, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <header className="relative pt-24 pb-32 px-6 flex-col items-center text-center overflow-hidden">
        <div className="glow-circle" style={{ top: '20%', left: '50%', transform: 'translate(-50%, -50%)' }}></div>
        
        <div className="container relative z-10 flex-col items-center gap-6" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 py-1 px-3 rounded-full border text-sm font-medium"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)', borderColor: 'var(--border-color)' }}
          >
            <span style={{ color: 'var(--accent-orange)' }}>●</span>
            <span>Real-time breach monitoring • Privacy-first</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold leading-tight"
          >
            Know When Your <br/>
            <span className="text-gradient-orange">Data Is Exposed.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-secondary max-w-2xl mt-4"
          >
            BreachAlert continuously monitors your email addresses for known data breaches and helps you respond before exposed information becomes a bigger threat.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex gap-4 mt-8"
          >
            <Link to="/signup" className="btn btn-primary text-lg px-8">
              Check My Email
            </Link>
            <Link to="/login" className="btn btn-secondary text-lg px-8">
              Explore Dashboard
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Dashboard Preview */}
      <section className="container pb-24 px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card p-6 md:p-8 rounded-2xl max-w-5xl mx-auto border"
          style={{ 
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--border-color)',
            backgroundColor: '#0a0a0a'
          }}
        >
          <div className="flex justify-between items-center mb-8 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>
            <h3 className="text-xl font-semibold">Security Overview</h3>
            <span className="text-sm text-secondary">Updated just now</span>
          </div>
          
          <div className="grid-cols-3 mb-8">
            <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
              <p className="text-sm text-secondary mb-1">Security Score</p>
              <p className="text-3xl font-bold" style={{ color: 'var(--status-warning)' }}>78<span className="text-lg text-muted">/100</span></p>
            </div>
            <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
              <p className="text-sm text-secondary mb-1">Protected Emails</p>
              <p className="text-3xl font-bold">3</p>
            </div>
            <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
              <p className="text-sm text-secondary mb-1">Breaches Found</p>
              <p className="text-3xl font-bold" style={{ color: 'var(--status-error)' }}>2</p>
            </div>
          </div>

          <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
            <div className="flex justify-between items-start">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded bg-red-500/20 flex items-center justify-center text-red-500">
                  <Shield size={20} style={{ color: 'var(--status-error)' }} />
                </div>
                <div>
                  <h4 className="font-semibold text-lg">LinkedIn</h4>
                  <p className="text-sm text-secondary mt-1">Exposed: Password, Email, Profile Information</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold px-2 py-1 rounded bg-red-500/20 text-red-400" style={{ color: 'var(--status-error)' }}>High Risk</span>
                <p className="text-xs text-muted mt-2">Detected: 2026-08-17</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="how-it-works" className="py-24 bg-[#0a0a0a] border-t" style={{ borderColor: 'var(--border-color)' }}>
        <div className="container px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">How BreachAlert Works</h2>
            <p className="text-secondary max-w-2xl mx-auto">Three simple steps to secure your digital identity.</p>
          </div>
          
          <div className="grid-cols-3">
            <div className="flex-col items-center text-center p-6 glass-card">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-6 border" style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                <span className="text-xl font-bold" style={{ color: 'var(--accent-orange)' }}>01</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Add Your Email</h3>
              <p className="text-secondary">Add the email addresses you want to monitor across the dark web and known databases.</p>
            </div>
            
            <div className="flex-col items-center text-center p-6 glass-card">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-6 border" style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                <span className="text-xl font-bold" style={{ color: 'var(--accent-orange)' }}>02</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Verify Ownership</h3>
              <p className="text-secondary">We send a verification email before monitoring begins to ensure privacy and security.</p>
            </div>
            
            <div className="flex-col items-center text-center p-6 glass-card">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-6 border" style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                <span className="text-xl font-bold" style={{ color: 'var(--accent-orange)' }}>03</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Detect & Alert</h3>
              <p className="text-secondary">BreachAlert checks trusted breach intelligence sources and alerts you when exposure is detected.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Attribution Footer */}
      <footer className="py-8 border-t text-center text-sm text-muted" style={{ borderColor: 'var(--border-color)' }}>
        <p>Breach intelligence provided by <a href="https://xposedornot.com" target="_blank" rel="noreferrer" className="hover:text-white underline">XposedOrNot</a>.</p>
      </footer>
    </div>
  );
}
