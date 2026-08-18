import React, { useState } from 'react';
import { User } from '../types';
import {
  ShieldCheck,
  Shield,
  UserPlus,
  LogIn,
  Camera,
  Layers,
  Trophy,
  AlertCircle,
  Building2,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onLoginSuccess: (user: User) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [roleType, setRoleType] = useState<'staff' | 'admin'>('staff');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [avatarColor, setAvatarColor] = useState('bg-amber-600');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const avatarColorOptions = [
    { label: 'Amber', value: 'bg-amber-600' },
    { label: 'Emerald', value: 'bg-emerald-600' },
    { label: 'Rose', value: 'bg-rose-600' },
    { label: 'Blue', value: 'bg-blue-600' },
    { label: 'Purple', value: 'bg-purple-600' },
    { label: 'Cyan', value: 'bg-cyan-600' },
    { label: 'Teal', value: 'bg-teal-600' },
    { label: 'Orange', value: 'bg-orange-600' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'register') {
        if (!name.trim() || !username.trim() || !password) {
          setError('Please provide your full name, username, and password.');
          setLoading(false);
          return;
        }

        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, username, password, avatarColor }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Registration failed. Please try a different username.');
        }

        onLoginSuccess(data.user);
      } else {
        // Login mode
        const targetUsername = roleType === 'admin' && !username ? 'admin' : username;
        const targetPassword = roleType === 'admin' && !password ? '1234' : password;

        if (!targetUsername || !targetPassword) {
          setError('Please enter both username and password.');
          setLoading(false);
          return;
        }

        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: targetUsername, password: targetPassword }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Invalid credentials. Please check your username and password.');
        }

        onLoginSuccess(data.user);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillQuickAccount = async (u: string, p: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Quick login failed');
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col justify-center py-8 sm:py-12 overflow-hidden [perspective:1200px]">
      {/* Background Campus Image with 3D Parallax Gradient Tint */}
      <div 
        className="absolute inset-0 bg-cover bg-center z-0 opacity-20 pointer-events-none transform scale-105 transition-transform duration-1000"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1920&q=80')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50/90 via-stone-50/95 to-amber-100/90 z-0 pointer-events-none" />

      {/* Floating 3D Decorative Badges */}
      <div className="hidden xl:flex absolute bottom-4 left-12 z-20 items-center space-x-4">
        <motion.div 
          animate={{ y: [0, -12, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="flex items-center space-x-2 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-xl border border-amber-300/60"
        >
          <span className="text-xl">🌟</span>
          <div>
            <p className="text-xs font-bold text-stone-900">5.0 Star Standards</p>
            <p className="text-[10px] text-stone-500 font-medium">EPA Health Compliance</p>
          </div>
        </motion.div>

        <motion.div 
          animate={{ y: [0, 12, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
          className="flex items-center space-x-2 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-xl border border-amber-300/60"
        >
          <span className="text-xl">🛡️</span>
          <div>
            <p className="text-xs font-bold text-stone-900">Verified Photo Audits</p>
            <p className="text-[10px] text-stone-500 font-medium">100% Accountable</p>
          </div>
        </motion.div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center max-w-7xl mx-auto w-full px-4 sm:px-6">
        
        {/* Left Column: School Custodial Hero & Overview */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-300 text-[#6B0D28] text-xs font-bold shadow-sm">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>Campus Custodial &amp; Facilities Sanitation Ops</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#5B061E] tracking-tight leading-tight">
              Keep Campus Clean, Safe &amp;{' '}
              <span className="text-amber-600 underline decoration-amber-400 decoration-wavy decoration-2">
                Inspection-Ready
              </span>
            </h1>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed max-w-2xl font-normal">
              EduClean equips school facilities directors and custodial teams with real-time zone scheduling, photo-verified sanitization audits, health compliance scoring, and staff performance rewards.
            </p>
          </div>

          {/* Key Platform Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm flex items-start space-x-3 hover:border-amber-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#6B0D28] flex items-center justify-center shrink-0 border border-amber-200 shadow-inner">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-stone-900">Zone-Specific Schedules</h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Detailed checklists for science labs, cafeterias, gymnasiums, and restrooms.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm flex items-start space-x-3 hover:border-amber-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#6B0D28] flex items-center justify-center shrink-0 border border-amber-200 shadow-inner">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-stone-900">Photo Proof Verification</h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Live camera snapshots and image uploads verify task completion before sign-off.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm flex items-start space-x-3 hover:border-amber-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#6B0D28] flex items-center justify-center shrink-0 border border-amber-200 shadow-inner">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-stone-900">Director Audits &amp; Ratings</h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  EPA sanitization rubrics, 1–5 star scores, and constructive custodial feedback.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm flex items-start space-x-3 hover:border-amber-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200 shadow-inner">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-stone-900">Custodial Leaderboards</h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Earn points, maintain clean streaks, and recognize top custodial performance.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 3D Interactive Login & Signup Card */}
        <div className="lg:col-span-5 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white/95 backdrop-blur-xl border-2 border-amber-300/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative [transform-style:preserve-3d] hover:shadow-[0_25px_50px_-12px_rgba(107,13,40,0.25)] transition-all duration-500"
          >
            
            {/* Top Auth Navigation Tabs */}
            <div className="flex bg-stone-100 p-1 rounded-xl border border-stone-200 mb-5">
              <button
                id="landing-tab-login"
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 min-h-[36px] ${
                  mode === 'login'
                    ? 'bg-[#6B0D28] text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <LogIn className="w-3.5 h-3.5 text-amber-400" />
                <span>Log In</span>
              </button>

              <button
                id="landing-tab-signup"
                type="button"
                onClick={() => {
                  setMode('register');
                  setRoleType('staff');
                  setError(null);
                }}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 min-h-[36px] ${
                  mode === 'register'
                    ? 'bg-amber-500 text-[#4C0519] shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up (Staff)</span>
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="font-semibold">{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              
              {/* Role Toggle for Login Mode */}
              {mode === 'login' && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Account Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRoleType('staff');
                        setUsername('');
                        setPassword('');
                        setError(null);
                      }}
                      className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition-all min-h-[36px] ${
                        roleType === 'staff'
                          ? 'bg-amber-50 border-amber-500 text-[#6B0D28]'
                          : 'bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5 text-amber-600" />
                      <span>Custodial Staff</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRoleType('admin');
                        setUsername('admin');
                        setPassword('1234');
                        setError(null);
                      }}
                      className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition-all min-h-[36px] ${
                        roleType === 'admin'
                          ? 'bg-blue-50 border-blue-500 text-blue-900 ring-1 ring-blue-500'
                          : 'bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5 text-blue-600" />
                      <span>Facilities Director</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-blue-600 text-white uppercase ml-1">
                        Admin
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Full Name for Signup */}
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Full Name &amp; Sector Title
                    </label>
                    <input
                      id="landing-input-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Alex Johnson (Science Wing Custodian)"
                      className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                    />
                  </div>

                  {/* Avatar Background Color Selector */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center justify-between">
                      <span>Avatar Background Color</span>
                      <span className="text-[10px] text-stone-500 font-normal">Choose your profile badge color</span>
                    </label>
                    <div className="flex items-center space-x-2 overflow-x-auto py-1">
                      {avatarColorOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setAvatarColor(opt.value)}
                          className={`w-7 h-7 rounded-lg ${opt.value} flex items-center justify-center text-white text-xs font-bold transition-all shadow-sm ${
                            avatarColor === opt.value
                              ? 'ring-2 ring-offset-2 ring-[#6B0D28] scale-110'
                              : 'opacity-85 hover:opacity-100'
                          }`}
                          title={opt.label}
                        >
                          {name ? name.charAt(0).toUpperCase() : '★'}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Username Input */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Username
                </label>
                <input
                  id="landing-input-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    mode === 'register'
                      ? 'e.g., alexj'
                      : roleType === 'admin'
                      ? 'admin'
                      : 'e.g., marcus, sarah, elena'
                  }
                  className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                />
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Password
                </label>
                <input
                  id="landing-input-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                />
              </div>

              {/* Submit Button */}
              <button
                id="landing-btn-submit"
                type="submit"
                disabled={loading}
                className={`w-full py-2 px-4 rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center space-x-2 min-h-[38px] disabled:opacity-50 ${
                  mode === 'register'
                    ? 'bg-amber-500 hover:bg-amber-400 text-[#4C0519]'
                    : 'bg-[#6B0D28] hover:bg-[#800020] text-white'
                }`}
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'register' ? (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Create Custodian Account</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4 text-amber-400" />
                        <span>Sign In to EduClean Hub</span>
                      </>
                    )}
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Access Accounts for Easy Evaluation */}
            <div className="mt-5 pt-4 border-t border-stone-200">
              <p className="text-[10px] font-bold tracking-wider text-stone-500 uppercase mb-2 text-center">
                One-Click Demonstration Logins
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="landing-quick-admin"
                  type="button"
                  onClick={() => fillQuickAccount('admin', '1234')}
                  className="p-2 text-left bg-blue-50/70 hover:bg-blue-100 border border-blue-200 hover:border-blue-400 rounded-xl text-xs transition-all flex items-center space-x-2 group min-h-[38px]"
                >
                  <div className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Shield className="w-3 h-3" />
                  </div>
                  <div className="overflow-hidden">
                    <div className="flex items-center space-x-1">
                      <p className="font-bold text-blue-900 group-hover:text-blue-950 truncate text-[11px]">Director</p>
                      <span className="text-[8px] bg-blue-600 text-white px-1 rounded font-black uppercase">Admin</span>
                    </div>
                    <p className="text-[10px] text-blue-700 font-mono truncate">admin / 1234</p>
                  </div>
                </button>

                <button
                  id="landing-quick-marcus"
                  type="button"
                  onClick={() => fillQuickAccount('marcus', 'password123')}
                  className="p-2 text-left bg-stone-50 hover:bg-amber-50 border border-stone-200 hover:border-amber-400 rounded-xl text-xs transition-all flex items-center space-x-2 group min-h-[38px]"
                >
                  <div className="w-6 h-6 rounded-md bg-amber-500 text-[#4C0519] flex items-center justify-center shrink-0 font-bold text-xs shadow-sm">
                    M
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-stone-800 group-hover:text-amber-800 truncate text-[11px]">Marcus (Lead)</p>
                    <p className="text-[10px] text-stone-500 font-mono truncate">580 pts • Rank #1</p>
                  </div>
                </button>

                <button
                  id="landing-quick-sarah"
                  type="button"
                  onClick={() => fillQuickAccount('sarah', 'password123')}
                  className="p-2 text-left bg-stone-50 hover:bg-amber-50 border border-stone-200 hover:border-amber-400 rounded-xl text-xs transition-all flex items-center space-x-2 group min-h-[38px]"
                >
                  <div className="w-6 h-6 rounded-md bg-[#800020] text-amber-300 flex items-center justify-center shrink-0 font-bold text-xs shadow-sm">
                    S
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-stone-800 group-hover:text-amber-800 truncate text-[11px]">Sarah (Cafeteria)</p>
                    <p className="text-[10px] text-stone-500 font-mono truncate">420 pts • 9 tasks</p>
                  </div>
                </button>

                <button
                  id="landing-quick-elena"
                  type="button"
                  onClick={() => fillQuickAccount('elena', 'password123')}
                  className="p-2 text-left bg-stone-50 hover:bg-amber-50 border border-stone-200 hover:border-amber-400 rounded-xl text-xs transition-all flex items-center space-x-2 group min-h-[38px]"
                >
                  <div className="w-6 h-6 rounded-md bg-amber-600 text-white flex items-center justify-center shrink-0 font-bold text-xs shadow-sm">
                    E
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-stone-800 group-hover:text-amber-800 truncate text-[11px]">Elena (Science)</p>
                    <p className="text-[10px] text-stone-500 font-mono truncate">390 pts • 8 tasks</p>
                  </div>
                </button>
              </div>
            </div>

          </motion.div>
        </div>

      </div>
    </div>
  );
};
