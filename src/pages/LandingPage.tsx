import React from 'react';
import Navbar from '../components/Navbar';
import { Shield, Lock, Bell, Search, Activity, ArrowRight, Zap, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Radar Effect */}
      <div className="bg-radar"></div>
      
      <Navbar />
      
      {/* Hero Section */}
      <header className="relative pt-32 pb-24 px-6 flex flex-col items-center text-center z-10">
        <div className="container-sm flex flex-col items-center gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full border bg-surface text-sm font-medium border-light"
          >
            <span className="text-accent animate-pulse-slow">●</span>
            <span className="text-secondary">MONITORING ACTIVE • Threat intelligence updated recently</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold leading-tight"
          >
            Know the moment your <br/>
            <span className="text-gradient-blue">data is exposed.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-secondary max-w-2xl mt-2"
          >
            BreachAlert continuously monitors your email addresses for known data breaches and alerts you when your information is at risk.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 mt-8 w-full sm:w-auto"
          >
            <Link to="/signup" className="btn btn-accent text-base px-8 py-3 w-full sm:w-auto">
              Check Your Exposure
            </Link>
            <a href="#how-it-works" className="btn btn-secondary text-base px-8 py-3 w-full sm:w-auto">
              Explore BreachAlert
            </a>
          </motion.div>
        </div>
      </header>

      {/* Trust Section */}
      <section className="py-12 border-y border-light bg-surface z-10">
        <div className="container text-center">
          <p className="text-sm font-semibold uppercase text-muted mb-6 tracking-widest">Built for privacy. Designed for security.</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-12">
            {['Secure monitoring', 'Email verification', 'Privacy-first architecture', 'Breach intelligence', 'Real-time alerts'].map((text, i) => (
              <div key={i} className="flex items-center gap-2 text-secondary text-sm font-medium">
                <CheckCircle size={16} className="text-accent" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-32 relative z-10">
        <div className="container px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-secondary max-w-2xl mx-auto text-lg">Three simple steps to secure your digital identity.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-px bg-border-color z-0"></div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col items-center text-center relative z-10">
              <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6 glass-panel border border-light">
                <span className="text-3xl font-bold text-accent">01</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Add your email</h3>
              <p className="text-secondary max-w-xs">Add an email address you want BreachAlert to monitor.</p>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="flex flex-col items-center text-center relative z-10">
              <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6 glass-panel border border-light">
                <span className="text-3xl font-bold text-accent">02</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Verify ownership</h3>
              <p className="text-secondary max-w-xs">Confirm that you own the email address before monitoring begins.</p>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="flex flex-col items-center text-center relative z-10">
              <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6 glass-panel border border-light">
                <span className="text-3xl font-bold text-accent">03</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Get alerted</h3>
              <p className="text-secondary max-w-xs">Receive an alert when a new breach affecting your monitored email is detected.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 bg-surface border-t border-light relative z-10">
        <div className="container px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Enterprise-Grade Monitoring</h2>
            <p className="text-secondary max-w-2xl mx-auto text-lg">Powerful features designed to keep your information secure.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glass-card p-8">
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-6 border border-light text-accent">
                <Activity size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-3">Continuous Monitoring</h3>
              <p className="text-secondary">Keep track of your monitored email addresses against known databases 24/7.</p>
            </div>
            
            <div className="glass-card p-8">
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-6 border border-light text-accent">
                <Search size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-3">Exposure Details</h3>
              <p className="text-secondary">Understand exactly what information was exposed (Passwords, Phone numbers, DOB, etc).</p>
            </div>
            
            <div className="glass-card p-8">
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-6 border border-light text-accent">
                <Bell size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-3">Instant Alerts</h3>
              <p className="text-secondary">Notify users immediately when a newly detected breach is discovered by our scanners.</p>
            </div>

            <div className="glass-card p-8 lg:col-span-3 flex flex-col md:flex-row items-center gap-8 bg-gradient-to-br from-blue-900/10 to-transparent">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">Actionable Guidance</h3>
                <p className="text-secondary mb-6 text-lg">We don't just tell you that you were breached. We give you precise, actionable security recommendations based on the exact data types exposed.</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Lock className="text-accent mt-1 flex-shrink-0" size={20} />
                    <div>
                      <p className="font-semibold text-sm">Password exposed:</p>
                      <p className="text-secondary text-sm">Change your password immediately and avoid reusing it elsewhere.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex-1 w-full relative">
                <div className="glass-panel p-6 border-l-4" style={{ borderLeftColor: 'var(--status-error)' }}>
                  <div className="flex items-center gap-3 mb-2">
                    <Shield className="text-error" size={20} />
                    <h4 className="font-semibold">Critical Exposure</h4>
                  </div>
                  <p className="text-sm text-secondary">Password credentials found in a known breach.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 relative z-10">
        <div className="container px-6 max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple Pricing</h2>
            <p className="text-secondary max-w-2xl mx-auto text-lg">Start protecting your identity today.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass-card p-8 border border-light">
              <h3 className="text-2xl font-bold mb-2">Free</h3>
              <p className="text-4xl font-bold mb-6">$0<span className="text-lg text-secondary font-normal">/mo</span></p>
              <ul className="space-y-4 mb-8 text-secondary">
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-accent" /> Monitor 1 email</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-accent" /> Manual scans</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-accent" /> Breach history</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-accent" /> Basic alerts</li>
              </ul>
              <Link to="/signup" className="btn btn-secondary w-full py-3">Get Started</Link>
            </div>
            
            <div className="glass-card p-8 border border-accent relative">
              <div className="absolute top-0 right-8 transform -translate-y-1/2">
                <span className="bg-accent text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Recommended</span>
              </div>
              <h3 className="text-2xl font-bold mb-2">Family</h3>
              <p className="text-4xl font-bold mb-6">$5<span className="text-lg text-secondary font-normal">/mo</span></p>
              <ul className="space-y-4 mb-8 text-secondary">
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-accent" /> Monitor up to 5 emails</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-accent" /> Automated daily scans</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-accent" /> Advanced alerts</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-accent" /> Priority monitoring</li>
              </ul>
              <Link to="/signup" className="btn btn-accent w-full py-3">Upgrade</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Attribution Footer */}
      <footer className="py-8 border-t border-light bg-surface text-center text-sm text-secondary relative z-10">
        <p>BreachAlert uses trusted breach intelligence sources to detect known exposures.</p>
        <p className="mt-2 text-xs text-muted">Powered by <a href="https://xposedornot.com" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">XposedOrNot</a>.</p>
      </footer>
    </div>
  );
}
