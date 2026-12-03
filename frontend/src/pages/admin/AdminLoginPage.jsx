import { Eye, EyeOff, Shield, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SEO from '../../components/SEO';
import { getCurrentAdminApi, getStoredToken, loginAdminApi } from '../../services/api';

export default function AdminLoginPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function check() {
      if (!getStoredToken()) {
        if (active) setCheckingSession(false);
        return;
      }
      try {
        await getCurrentAdminApi();
        if (active) navigate('/admin/dashboard', { replace: true });
      } catch {
        if (active) setCheckingSession(false);
      }
    }
    check();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError('Please enter your admin name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await loginAdminApi({ name: trimmedName, email: trimmedEmail, password });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid admin name, email, or password.');
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF9F5] text-sm text-[#6B5E68]">
        <SEO title="Admin Sign In" />
        Checking session...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#F8EDEF]/70 to-[#FFF9F5] px-4 py-12">
      <SEO title="Admin Sign In" description="Protected editorial dashboard for GlowNest." noIndex={true} />

      <Link to="/" className="mb-8 inline-flex items-center gap-2.5 group">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#A66B83] border border-[#A66B83]/20 shadow-xs">
          <Sparkles className="w-4 h-4" />
        </span>
        <span className="font-editorial text-3xl font-semibold text-[#292329]">
          Glow<span className="text-[#A66B83]">Nest</span>
        </span>
      </Link>

      <div className="w-full max-w-md rounded-[2rem] bg-white border border-[#A66B83]/15 p-8 sm:p-10 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F8EDEF] text-[#A66B83]">
            <Shield className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A66B83]">
              GlowNest CMS
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#292329] leading-none">
              Admin Sign In
            </h1>
          </div>
        </div>

        <p className="text-xs text-[#6B5E68] mt-3 mb-6 leading-relaxed">
          Sign in with your administrator name, email, and password to access the
          editorial dashboard.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="admin-name" className="block text-xs font-semibold text-[#292329] mb-1.5">
              Admin Name
            </label>
            <input
              id="admin-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              placeholder="Your admin name"
              className="w-full rounded-xl border border-[#A66B83]/20 bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#292329] focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40 disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#292329] mb-1.5">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              placeholder="admin@yourdomain.com"
              className="w-full rounded-xl border border-[#A66B83]/20 bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#292329] focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40 disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#292329] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#A66B83]/20 bg-[#FFF9F5]/60 pl-4 pr-11 py-2.5 text-sm text-[#292329] focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B5E68] hover:text-[#A66B83] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#A66B83] py-3 text-sm font-semibold text-white hover:bg-[#8C556B] transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>

      <Link
        to="/"
        className="mt-6 text-xs font-medium text-[#6B5E68] hover:text-[#A66B83] transition-colors"
      >
        &larr; Return to GlowNest Public Website
      </Link>
    </div>
  );
}
