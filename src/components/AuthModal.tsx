import React, { useState } from 'react';
import { User } from '../types';
import { Shield, UserPlus, LogIn, CheckCircle2, Key, AlertCircle, X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [authMode, setAuthMode] = useState<'staff_login' | 'staff_register' | 'admin_login'>('staff_login');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const parseApiResponse = async (res: Response) => {
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const rawText = await res.text().catch(() => '');
      if (rawText.toLowerCase().includes('server error') || res.status === 500) {
        throw new Error('Database connection error on Vercel. Please ensure DATABASE_URL or POSTGRES_URL environment variable is configured in Vercel project settings.');
      }
      if (res.status === 404) {
        throw new Error('API route not found (404). Please ensure server API endpoint is deployed on Vercel.');
      }
      throw new Error(`Server error (${res.status}). ${rawText ? rawText.slice(0, 80) : ''}`);
    }
    return await res.json();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (authMode === 'staff_register') {
        if (!name.trim() || !username.trim() || !password) {
          setError('Please fill in all fields.');
          setLoading(false);
          return;
        }

        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, username, password }),
        });

        const data = await parseApiResponse(res);
        if (!res.ok) {
          throw new Error(data.error || 'Failed to register staff account');
        }

        onLoginSuccess(data.user);
        onClose();
      } else {
        const targetUsername = authMode === 'admin_login' ? (username || 'admin') : username;
        const targetPassword = authMode === 'admin_login' ? (password || '1234') : password;

        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: targetUsername, password: targetPassword }),
        });

        const data = await parseApiResponse(res);
        if (!res.ok) {
          throw new Error(data.error || 'Login failed. Please check your credentials.');
        }

        onLoginSuccess(data.user);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fillAdminCredentials = () => {
    setAuthMode('admin_login');
    setUsername('admin');
    setPassword('1234');
    setError(null);
  };

  const quickLoginAs = async (u: string, p: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p }),
      });
      const data = await parseApiResponse(res);
      if (!res.ok) throw new Error(data.error || 'Quick login failed');
      onLoginSuccess(data.user);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-stone-200 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative">
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Tabs */}
        <div className="flex border-b border-stone-200 bg-stone-50 pr-10">
          <button
            id="tab-login"
            onClick={() => {
              setAuthMode('staff_login');
              setError(null);
            }}
            className={`flex-1 py-3 px-2 text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 min-h-[40px] ${
              authMode === 'staff_login' || authMode === 'staff_register'
                ? 'text-[#6B0D28] border-b-2 border-[#6B0D28] bg-white'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </button>

          <div className="w-px bg-stone-200 my-2" />

          <button
            id="tab-admin"
            onClick={() => {
              setAuthMode('admin_login');
              setUsername('admin');
              setPassword('1234');
              setError(null);
            }}
            className={`flex-1 py-3 px-2 text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 min-h-[40px] ${
              authMode === 'admin_login'
                ? 'text-blue-700 border-b-2 border-blue-600 bg-blue-50/50'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-blue-600" />
            <span>Admin</span>
            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-blue-600 text-white uppercase">
              Badge
            </span>
          </button>
        </div>

        <div className="p-6">
          {/* Top Banner Details */}
          {authMode === 'admin_login' && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-start space-x-3 text-xs text-blue-900">
              <Key className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-blue-900 flex items-center space-x-2">
                  <span>Admin Sign In Credentials</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-blue-600 text-white uppercase">
                    Admin
                  </span>
                </p>
                <p className="mt-0.5 text-stone-700">
                  Username: <strong className="font-mono text-blue-800">admin</strong> | Password: <strong className="font-mono text-blue-800">1234</strong>
                </p>
              </div>
            </div>
          )}

          {authMode === 'staff_register' && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-3 text-xs text-[#6B0D28]">
              <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#6B0D28]">Create Custodial Account</p>
                <p className="mt-0.5 text-stone-700">Receive routines, submit photo verification, earn points, and climb the rankings!</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center space-x-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'staff_register' && (
              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1.5">
                  Full Name
                </label>
                <input
                  id="input-name"
                  type="text"
                  placeholder="e.g., Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5">
                Username
              </label>
              <input
                id="input-username"
                type="text"
                placeholder={authMode === 'admin_login' ? 'admin' : 'e.g., marcus'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28] font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5">
                Password
              </label>
              <input
                id="input-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                required
              />
            </div>

            <button
              id="btn-auth-submit"
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center space-x-2 bg-[#6B0D28] hover:bg-[#520A1F] text-amber-300 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-amber-300/30 border-t-amber-300 rounded-full animate-spin" />
              ) : authMode === 'staff_register' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              ) : authMode === 'admin_login' ? (
                <>
                  <Shield className="w-4 h-4" />
                  <span>Sign In as Admin</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Don't have an account? Create */}
          {authMode !== 'admin_login' && (
            <div className="mt-4 text-center text-xs text-stone-600">
              {authMode === 'staff_login' ? (
                <span>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('staff_register');
                      setError(null);
                    }}
                    className="text-[#6B0D28] font-extrabold hover:underline"
                  >
                    create
                  </button>
                </span>
              ) : (
                <span>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('staff_login');
                      setError(null);
                    }}
                    className="text-[#6B0D28] font-extrabold hover:underline"
                  >
                    sign in
                  </button>
                </span>
              )}
            </div>
          )}

          {/* Quick Demo Test Accounts */}
          <div className="mt-6 pt-5 border-t border-stone-200">
            <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase mb-2.5 text-center">
              Quick One-Click Demo Accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-quick-admin"
                type="button"
                onClick={fillAdminCredentials}
                className="p-2 text-left bg-blue-50/60 hover:bg-blue-100/80 border border-blue-200 hover:border-blue-400 rounded-xl text-xs transition-colors flex items-center space-x-2 group shadow-sm"
              >
                <div className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Shield className="w-3 h-3" />
                </div>
                <div className="overflow-hidden">
                  <div className="flex items-center space-x-1">
                    <p className="font-bold text-blue-900 group-hover:text-blue-950 truncate">Facilities Director</p>
                    <span className="text-[8px] bg-blue-600 text-white px-1 rounded font-black uppercase">Admin</span>
                  </div>
                  <p className="text-[10px] text-blue-700 font-mono truncate">admin / 1234</p>
                </div>
              </button>

              <button
                id="btn-quick-marcus"
                type="button"
                onClick={() => quickLoginAs('marcus', 'password123')}
                className="p-2 text-left bg-stone-50 hover:bg-amber-50/70 border border-stone-200 hover:border-amber-400 rounded-xl text-xs transition-colors flex items-center space-x-2 group shadow-sm"
              >
                <div className="w-6 h-6 rounded-md bg-amber-500 text-[#4C0519] flex items-center justify-center shrink-0 font-extrabold text-[11px]">
                  M
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-stone-900 group-hover:text-[#6B0D28] truncate">Marcus (Lead)</p>
                  <p className="text-[10px] text-stone-500 font-mono truncate">580 pts • Rank #1</p>
                </div>
              </button>

              <button
                id="btn-quick-sarah"
                type="button"
                onClick={() => quickLoginAs('sarah', 'password123')}
                className="p-2 text-left bg-stone-50 hover:bg-amber-50/70 border border-stone-200 hover:border-amber-400 rounded-xl text-xs transition-colors flex items-center space-x-2 group shadow-sm"
              >
                <div className="w-6 h-6 rounded-md bg-amber-500 text-[#4C0519] flex items-center justify-center shrink-0 font-extrabold text-[11px]">
                  S
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-stone-900 group-hover:text-[#6B0D28] truncate">Sarah (Cafeteria)</p>
                  <p className="text-[10px] text-stone-500 font-mono truncate">420 pts • 9 tasks</p>
                </div>
              </button>

              <button
                id="btn-quick-elena"
                type="button"
                onClick={() => quickLoginAs('elena', 'password123')}
                className="p-2 text-left bg-stone-50 hover:bg-amber-50/70 border border-stone-200 hover:border-amber-400 rounded-xl text-xs transition-colors flex items-center space-x-2 group shadow-sm"
              >
                <div className="w-6 h-6 rounded-md bg-amber-500 text-[#4C0519] flex items-center justify-center shrink-0 font-extrabold text-[11px]">
                  E
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-stone-900 group-hover:text-[#6B0D28] truncate">Elena (Science)</p>
                  <p className="text-[10px] text-stone-500 font-mono truncate">390 pts • 8 tasks</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
