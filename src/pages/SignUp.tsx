import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { Mail, Lock, Eye, EyeOff, UserPlus, User, ShieldCheck } from 'lucide-react';

export const SignUp: React.FC = () => {
  const { signUp, error, clearError, user, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    clearError();
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate, clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      showToast('All fields are required.', 'warning');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters long.', 'warning');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    const success = await signUp(name, email, password);
    if (success) {
      showToast(`Welcome aboard, ${name}! Your account has been initialized.`, 'success');
      navigate('/dashboard');
    } else {
      showToast('Signup failed. An account with this email may already exist.', 'error');
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-16 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] rounded-full bg-indigo-500/10 blur-[80px] pointer-events-none animate-blob" />
      <div className="absolute bottom-[25%] left-[10%] w-[300px] h-[300px] rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none animate-blob delay-500" />

      {/* Glass card container */}
      <div className="glass-panel w-full max-w-md p-8 rounded-3xl border-slate-200/10 z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20 mb-4">
            <UserPlus className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold font-display">Create Account</h2>
          <p className="text-slate-400 text-sm mt-1">Get started with secure expense tracking</p>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-xl border border-rose-500/30 bg-rose-500/5 text-rose-300 text-xs font-semibold text-center leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Full Name field */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 text-slate-500 w-[18px] h-[18px]" />
              <input
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input pl-11 pr-4 py-3 w-full text-sm outline-none"
                required
              />
            </div>
          </div>

          {/* Email field */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-slate-500 w-[18px] h-[18px]" />
              <input
                type="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input pl-11 pr-4 py-3 w-full text-sm outline-none"
                required
              />
            </div>
          </div>

          {/* Password field */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-slate-500 w-[18px] h-[18px]" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 6 characters"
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

          {/* Confirm Password field */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-slate-500 w-[18px] h-[18px]" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="glass-input pl-11 pr-4 py-3 w-full text-sm outline-none"
                required
              />
            </div>
          </div>

          {/* Guidelines */}
          {password && (
            <div className="mt-1 flex items-center gap-1.5 text-slate-400 text-xs font-semibold ml-1">
              <ShieldCheck className={`w-4 h-4 ${password.length >= 6 ? 'text-emerald-400' : 'text-slate-600'}`} />
              <span>Must be at least 6 characters long</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="magnetic-target mt-3 py-3 w-full text-center rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              'Create Free Account'
            )}
          </button>
        </form>

        {/* Redirect back to Login */}
        <p className="text-slate-500 text-xs font-semibold text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors font-bold">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
