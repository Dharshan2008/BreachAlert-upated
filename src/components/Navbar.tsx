import React from 'react';
import { Shield, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center py-4 px-6 md:px-12 border-b" style={{ borderColor: 'var(--border-color)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 50 }}>
      <Link to="/" className="flex items-center gap-2 font-bold text-xl">
        <Shield size={24} className="text-accent-orange" style={{ color: 'var(--accent-orange)' }} />
        <span>Breach<span className="text-secondary">Alert</span></span>
      </Link>
      
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-secondary">
        <a href="#product" className="hover:text-white transition-colors">Product</a>
        <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
        <a href="#security" className="hover:text-white transition-colors">Security</a>
        <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
      </div>
      
      <div className="hidden md:flex items-center gap-4">
        <Link to="/login" className="text-sm font-medium hover:text-white transition-colors">Sign In</Link>
        <Link to="/signup" className="btn btn-primary text-sm py-2 px-4">Get Started</Link>
      </div>
      
      <div className="md:hidden">
        <Menu size={24} className="text-secondary" />
      </div>
    </nav>
  );
}
