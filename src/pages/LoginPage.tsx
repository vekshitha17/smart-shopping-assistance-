import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';

export function LoginPage() {
  const { applyAuthSession, showToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const locState = (location.state as { from?: string; message?: string } | null) || null;
  const redirectTo = locState?.from || '/dashboard';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await ssaApi.login({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      await applyAuthSession(res.token, res.user);
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setForgotMessage(null);
    try {
      const res = await ssaApi.forgotPassword(forgotEmail.trim());
      setForgotMessage(res.message);
    } catch (err) {
      setForgotMessage(extractApiError(err));
    }
  }

  return (
    <div className="bg-gradient-to-br from-[#F2EFFF] via-[#F8F9FC] to-[#EEF4FF] min-h-[calc(100vh-100px)] py-14 px-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-[#E7E7F0] p-7 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-1.5 text-center">
          <span className="w-11 h-11 rounded-xl bg-[#F2EFFF] text-[#6254E8] inline-flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A]">
            Sign in to your account
          </h1>
          <p className="text-xs text-[#73758A]">
            Access your Smart Shopping Cart, Saved Addresses, Wishlist, and Order History.
          </p>
        </div>

        {locState?.message && (
          <div className="rounded-xl border border-[#D4CEFA] bg-[#F2EFFF] p-3.5 text-xs text-[#24243A] flex items-start gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#6254E8] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{locState.message}</span>
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="login-identifier" className="text-xs font-medium text-[#24243A]">
              Email Address or Username
            </label>
            <input
              id="login-identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@example.com or username"
              className="w-full rounded-lg border border-[#E7E7F0] px-3.5 py-2.5 text-sm text-[#24243A] focus:outline-none focus:border-[#6254E8]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="login-password" className="text-xs font-medium text-[#24243A]">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-[#E7E7F0] px-3.5 py-2.5 pr-10 text-sm text-[#24243A] focus:outline-none focus:border-[#6254E8]"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#73758A] hover:text-[#24243A] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-[#73758A] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#6254E8]"
              />
              Keep me signed in (30-day session)
            </label>
            <button
              type="button"
              onClick={() => setShowForgot((v) => !v)}
              className="text-[#6254E8] font-medium hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Signing in...' : locState?.from === '/checkout' ? 'Sign in & Continue to Checkout' : 'Sign in'}
          </button>
        </form>

        {showForgot && (
          <form
            onSubmit={handleForgot}
            className="rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] p-4 space-y-3"
          >
            <div className="text-xs font-semibold text-[#24243A]">Reset Password Request</div>
            <input
              type="email"
              required
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-xs text-[#24243A]"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#24243A] text-white text-xs font-medium cursor-pointer"
            >
              Generate Reset Request
            </button>
            {forgotMessage && <p className="text-xs text-[#73758A]">{forgotMessage}</p>}
          </form>
        )}

        <div className="text-center text-xs text-[#73758A] pt-2 border-t border-[#E7E7F0]">
          New to Smart Shopping Assistant?{' '}
          <Link
            to="/register"
            state={locState}
            className="text-[#6254E8] font-semibold hover:underline"
          >
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
