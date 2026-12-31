import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { APP_VERSION } from '../../constants/constants';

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
    <div className="audit-login-theme min-h-screen w-full flex flex-col justify-between text-white antialiased">
      {/* Main Centered Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        {/* Office Name & Institutional Emblem Header */}
        <header className="text-center max-w-xl mb-7">
          <div
            className="audit-login-emblem inline-flex items-center justify-center w-13 h-13 rounded-2xl text-2xl mb-3.5"
            aria-hidden="true"
          >
            🏛️
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
            प्रधान निदेशक लेखापरीक्षा का कार्यालय, रेलवे, मुंबई
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1.5 tracking-wide">
            Office of the Principal Director of Audit (PDA), Railway, Mumbai
          </p>
          <div className="audit-login-badge inline-block mt-3 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide">
            राजभाषा तिमाही प्रगति रिपोर्ट (QPR) पोर्टल · {APP_VERSION}
          </div>
        </header>

        {/* Crisp Login Card with Saffron Brass Top Accent Rule */}
        <section className="audit-login-card w-full max-w-sm rounded-2xl overflow-hidden">
          <div className="audit-login-card-rule w-full" aria-hidden="true" />

          <div className="p-6 sm:p-8">
            <h2
              className="text-lg font-extrabold text-center mb-6 tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              पोर्टल लॉगिन (Sign In)
            </h2>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="audit-login-label block text-xs font-bold mb-1.5"
                >
                  ईमेल आईडी / Email ID
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your-email@audit.local"
                  autoComplete="email"
                  className="audit-login-input w-full px-3.5 py-2.5 text-sm rounded-xl"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="audit-login-label block text-xs font-bold mb-1.5"
                >
                  पासवर्ड / Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="audit-login-input w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'पासवर्ड छिपाएँ' : 'पासवर्ड दिखाएँ'}
                    title={showPassword ? 'पासवर्ड छिपाएँ' : 'पासवर्ड दिखाएँ'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 text-sm p-1 rounded-md cursor-pointer"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 flex items-center gap-2"
                >
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="audit-login-btn w-full py-2.5 px-4 mt-1 rounded-xl text-sm font-bold shadow-sm active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? 'सत्यापन हो रहा है...' : 'लॉगिन करें →'}
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Subtle Attribution Footer on Slate Backdrop */}
      <footer className="px-4 py-3.5 border-t border-slate-800/80 bg-slate-950/35 text-center text-xs text-slate-400 leading-relaxed">
        Designed and Developed by: <strong className="text-slate-200 font-semibold">Bharat Bhushan</strong>, Senior Translation Officer (STO), Office of the Principal Director of Audit (PDA), Railway, Mumbai. · <span className="text-slate-300 font-semibold">{APP_VERSION}</span>
      </footer>
    </div>
  );
};
