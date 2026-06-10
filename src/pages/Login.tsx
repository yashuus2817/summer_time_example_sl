import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { Mail, Lock, Eye, EyeOff, LogIn, Code, Globe, KeyRound } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, error, clearError, user, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    // Clear error on mount
    clearError();
    // Redirect if already logged in
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate, clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password.', 'warning');
      return;
    }

    const success = await login(email, password);
    if (success) {
      showToast('Welcome back to SmartSpend!', 'success');
      navigate('/dashboard');
    } else {
      showToast('Login failed. Please check credentials.', 'error');
    }
  };

  const handleGuestFill = () => {
    setEmail('guest@smartspend.com');
    setPassword('password123');
    showToast('Guest credentials loaded! Click Sign In.', 'info');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-16 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[20%] left-[10%] w-[300px] h-[300px] rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none animate-blob" />
      <div className="absolute bottom-[25%] right-[10%] w-[300px] h-[300px] rounded-full bg-indigo-500/10 blur-[80px] pointer-events-none animate-blob delay-500" />

      {/* Glass card container */}
      <div className="glass-panel w-full max-w-md p-8 rounded-3xl border-slate-200/10 z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20 mb-4">
            <LogIn className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold font-display">Sign In to SmartSpend</h2>
          <p className="text-slate-400 text-sm mt-1">Unlock your intelligent financial dashboard</p>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-xl border border-rose-500/30 bg-rose-500/5 text-rose-300 text-xs font-semibold text-center leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email field */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-slate-500 w-[18px] h-[18px]" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input pl-11 pr-4 py-3 w-full text-sm outline-none"
                required
              />
            </div>
          </div>

          {/* Password field */}
          <div className="flex flex-col text-left">
            <div className="flex justify-between items-center mb-1.5 ml-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Password</label>
              <a href="#forgot" onClick={(e) => { e.preventDefault(); showToast('Simulated password reset sent.', 'info'); }} className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors font-semibold">
                Forgot?
              </a>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-slate-500 w-[18px] h-[18px]" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input pl-11 pr-11 py-3 w-full text-sm outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center justify-between text-slate-400 text-sm mt-1 ml-1 select-none">
            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-cyan-500 h-4 w-4 rounded border-slate-700 bg-slate-900"
              />
              <span>Remember me</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="magnetic-target mt-2 py-3 w-full text-center rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <>
                Sign In <LogIn className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6 text-center">
          <hr className="border-slate-800" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-950 px-3 text-xs font-bold text-slate-500 uppercase">
            Or Connect With
          </span>
        </div>

        {/* Social logins */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => showToast('Simulated Google Authentication initiated.', 'info')}
            className="px-4 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 hover:bg-slate-800/10 text-slate-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-rose-500" /> Google
          </button>
          <button
            onClick={() => showToast('Simulated GitHub Authentication initiated.', 'info')}
            className="px-4 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 hover:bg-slate-800/10 text-slate-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Code className="w-4 h-4" /> GitHub
          </button>
        </div>

        {/* Guest credentials bypass */}
        <button
          onClick={handleGuestFill}
          className="mt-6 w-full py-2.5 rounded-xl border border-dashed border-cyan-500/30 hover:border-cyan-500/60 bg-cyan-500/5 hover:bg-cyan-500/10 text-cyan-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer"
        >
          <KeyRound className="w-4 h-4" /> Load Guest Sandbox Account
        </button>

        {/* Sign Up redirect */}
        <p className="text-slate-500 text-xs font-semibold text-center mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-cyan-400 hover:text-cyan-300 transition-colors font-bold">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};
