import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Menu, X, ArrowRight, Wallet } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDashboard = location.pathname.startsWith('/dashboard');

  // Navigate & Scroll helper for landing page sections
  const handleScrollTo = (elementId: string) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/', { replace: true });
      setTimeout(() => {
        const el = document.getElementById(elementId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(elementId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (isDashboard) return null; // Sidebar handles navigation on Dashboard

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 w-full px-4 py-3 md:px-8">
      <div className="glass-panel mx-auto max-w-7xl px-4 py-3 md:px-6 rounded-2xl flex items-center justify-between border-slate-200/10">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold font-display text-glow-cyan">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 shadow-lg shadow-cyan-500/20 text-white">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
            SmartSpend
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          <button
            onClick={() => handleScrollTo('features')}
            className="text-slate-400 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => handleScrollTo('stats')}
            className="text-slate-400 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
          >
            Milestones
          </button>
          <button
            onClick={() => handleScrollTo('testimonials')}
            className="text-slate-400 hover:text-cyan-400 transition-colors duration-200 cursor-pointer"
          >
            Testimonials
          </button>
        </div>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-700/40 hover:border-cyan-500/30 text-slate-400 hover:text-cyan-400 hover:bg-slate-800/20 transition-all duration-300"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="magnetic-target px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/10 flex items-center gap-1.5 transition-all duration-300"
              >
                Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={logout}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-700/40 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 transition-all duration-300"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-slate-400 hover:text-white transition-colors duration-200 text-sm font-semibold"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="magnetic-target px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/10 flex items-center gap-1.5 transition-all duration-300"
              >
                Start Free <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Control Buttons */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="glass-panel absolute top-20 left-4 right-4 p-6 rounded-2xl flex flex-col gap-4 border-slate-200/10 md:hidden animate-fade-in">
          <button
            onClick={() => handleScrollTo('features')}
            className="text-left py-2 text-slate-300 hover:text-cyan-400 font-semibold"
          >
            Features
          </button>
          <button
            onClick={() => handleScrollTo('stats')}
            className="text-left py-2 text-slate-300 hover:text-cyan-400 font-semibold"
          >
            Milestones
          </button>
          <button
            onClick={() => handleScrollTo('testimonials')}
            className="text-left py-2 text-slate-300 hover:text-cyan-400 font-semibold"
          >
            Testimonials
          </button>
          
          <hr className="border-slate-800" />
          
          {user ? (
            <div className="flex flex-col gap-3">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-semibold text-sm"
              >
                Dashboard
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full py-2.5 rounded-xl border border-slate-700 text-slate-400 hover:text-rose-400 text-sm font-semibold"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl border border-slate-700 text-slate-300 font-semibold text-sm"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-semibold text-sm"
              >
                Start Free
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
