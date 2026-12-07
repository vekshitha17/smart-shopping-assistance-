import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShoppingBag, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import { COUNTRIES, getPasswordStrength } from '../utils/ssaLogic';
import type { CurrencyCode } from '../types/ssa';

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD', 'JPY'];

export function RegisterPage() {
  const { applyAuthSession, showToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const locState = (location.state as { from?: string; message?: string } | null) || null;
  const redirectTo = locState?.from || '/dashboard';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [country, setCountry] = useState('IN');
  const [preferredCurrency, setPreferredCurrency] = useState<CurrencyCode>('INR');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = getPasswordStrength(password);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await ssaApi.register({
        name: name.trim(),
        email: email.trim(),
        username: username.trim(),
        phone: phone.trim() || undefined,
        password,
        country,
        preferredCurrency,
      });
      await applyAuthSession(res.token, res.user);
      showToast('Account created! Welcome to Smart Shopping Assistant.', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-gradient-to-br from-[#EEF4FF] via-[#F8F9FC] to-[#F2EFFF] min-h-[calc(100vh-100px)] py-12 px-4">
      <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#E7E7F0] p-7 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-1.5 text-center">
          <span className="w-11 h-11 rounded-xl bg-[#EEF4FF] text-[#6254E8] inline-flex items-center justify-center mx-auto">
            <UserPlus className="w-5 h-5" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A]">
            Create your free account
          </h1>
          <p className="text-xs text-[#73758A]">
            Save multi-store carts, delivery addresses, price alerts, and track all orders from one place.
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="reg-name" className="text-xs font-medium text-[#24243A]">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm text-[#24243A] focus:outline-none focus:border-[#6254E8]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-username" className="text-xs font-medium text-[#24243A]">
                Username
              </label>
              <input
                id="reg-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="aarav_shop"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm text-[#24243A] focus:outline-none focus:border-[#6254E8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="reg-email" className="text-xs font-medium text-[#24243A]">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm text-[#24243A] focus:outline-none focus:border-[#6254E8]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-phone" className="text-xs font-medium text-[#24243A]">
                Phone Number (Optional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm text-[#24243A] focus:outline-none focus:border-[#6254E8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="reg-password" className="text-xs font-medium text-[#24243A]">
                Password (min 8 chars)
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 pr-9 text-sm text-[#24243A] focus:outline-none focus:border-[#6254E8]"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#73758A] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <span className="text-[#73758A]">Strength:</span>
                  <span
                    className={`font-semibold ${
                      strength.label === 'Strong'
                        ? 'text-emerald-700'
                        : strength.label === 'Good'
                          ? 'text-[#6254E8]'
                          : 'text-amber-700'
                    }`}
                  >
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-confirm" className="text-xs font-medium text-[#24243A]">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm text-[#24243A] focus:outline-none focus:border-[#6254E8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="reg-country" className="text-xs font-medium text-[#24243A]">
                Country
              </label>
              <select
                id="reg-country"
                value={country}
                onChange={(e) => {
                  const nextCountry = e.target.value;
                  setCountry(nextCountry);
                  const found = COUNTRIES.find((c) => c.code === nextCountry);
                  if (found) setPreferredCurrency(found.defaultCurrency);
                }}
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm bg-white text-[#24243A]"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-currency" className="text-xs font-medium text-[#24243A]">
                Preferred Currency
              </label>
              <select
                id="reg-currency"
                value={preferredCurrency}
                onChange={(e) => setPreferredCurrency(e.target.value as CurrencyCode)}
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm bg-white font-mono-num text-[#24243A]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? 'Creating account...'
              : locState?.from === '/checkout'
                ? 'Create Account & Continue to Checkout'
                : 'Create Account'}
          </button>
        </form>

        <div className="text-center text-xs text-[#73758A] pt-2 border-t border-[#E7E7F0]">
          Already have an account?{' '}
          <Link
            to="/login"
            state={locState}
            className="text-[#6254E8] font-semibold hover:underline"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
