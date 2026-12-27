import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signIn } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(err.message || 'ईमेल या पासवर्ड गलत है। कृपया पुनः प्रयास करें।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col justify-between text-white antialiased"
      style={{ background: 'linear-gradient(145deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)' }}
    >
      {/* Main Centered Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-10">
        {/* Office Name Header */}
        <div className="text-center max-w-xl mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 border border-white/20 text-2xl mb-3 shadow-inner">
            🏛️
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
            प्रधान निदेशक लेखापरीक्षा का कार्यालय, रेलवे, मुंबई
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200/90 font-medium mt-1">
            Office of the Principal Director of Audit (PDA), Railway, Mumbai
          </p>
          <div className="inline-block mt-2.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-indigo-100">
            राजभाषा तिमाही प्रगति रिपोर्ट (QPR) पोर्टल
          </div>
        </div>

        {/* Minimalist Login Card */}
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-6 sm:p-7 text-slate-900">
          <h2 className="text-lg font-extrabold text-slate-900 text-center mb-5">
            पोर्टल लॉगिन (Sign In)
          </h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ईमेल आईडी / Email ID
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your-email@audit.local"
                autoComplete="email"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                पासवर्ड / Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl border border-slate-300 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm p-1"
                  title={showPassword ? 'पासवर्ड छिपाएँ' : 'पासवर्ड दिखाएँ'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white shadow-md hover:opacity-95 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
            >
              {loading ? 'सत्यापन हो रहा है...' : 'लॉगिन करें →'}
            </button>
          </form>
        </div>
      </main>

      {/* Minimal Footer with Developer Credit */}
      <footer className="px-4 py-3 border-t border-white/10 bg-black/20 text-center text-xs text-indigo-100/80">
        Designed and Developed by: <strong className="text-white">Bharat Bhushan</strong>, Senior Translation Officer (STO), Office of the Principal Director of Audit (PDA), Railway, Mumbai.
      </footer>
    </div>
  );
};
