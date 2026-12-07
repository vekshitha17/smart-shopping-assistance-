import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Globe,
  Heart,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUNTRIES } from '../utils/ssaLogic';
import type { CurrencyCode } from '../types/ssa';

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD', 'JPY'];

export function Navbar() {
  const {
    user,
    country,
    currency,
    setCountryAndCurrency,
    setCurrency,
    cart,
    wishlistIds,
    unreadCount,
    compareIds,
    activeCategoryTheme,
    cartBounceTick,
    logout,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
      isActive
        ? 'bg-[var(--theme-secondary)] text-[var(--theme-accent-deep)]'
        : 'text-[#73758A] hover:text-[#24243A] hover:bg-[#F8F9FC]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[var(--theme-border)] theme-surface-transition">
      {/* Utility Bar */}
      <div
        className="border-b border-[var(--theme-border)] text-xs text-[#24243A] theme-surface-transition"
        style={{ backgroundColor: activeCategoryTheme.secondary }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-3">
          <p className="hidden md:block truncate text-[#73758A] font-medium">
            Shop Smarter · Compare Everywhere · Save More · Track Easily
          </p>
          <div className="flex items-center gap-3 ml-auto">
            <label className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#6254E8]" aria-hidden="true" />
              <span className="sr-only">Country</span>
              <select
                aria-label="Select country"
                value={country}
                onChange={(e) => setCountryAndCurrency(e.target.value)}
                className="bg-transparent font-medium text-[#24243A] focus:outline-none cursor-pointer max-w-[110px] truncate"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} · {c.name.replace('United Arab Emirates', 'UAE').replace('United Kingdom', 'UK').replace('United States', 'USA').replace('European Union', 'EU')}
                  </option>
                ))}
              </select>
            </label>
            <span className="text-[#D4D2E6]" aria-hidden="true">|</span>
            <label className="inline-flex items-center gap-1">
              <span className="sr-only">Currency</span>
              <select
                aria-label="Select currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent font-mono-num font-semibold text-[#24243A] focus:outline-none cursor-pointer"
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
            <span className="hidden sm:inline text-[#D4D2E6]" aria-hidden="true">|</span>
            <Link
              to="/orders"
              className="hidden sm:inline-flex items-center gap-1 text-[#24243A] hover:text-[#6254E8] font-medium whitespace-nowrap"
            >
              <Package className="w-3.5 h-3.5 text-[#6254E8]" aria-hidden="true" />
              My Orders
            </Link>
            <Link
              to="/tracking"
              className="hidden md:inline text-[#24243A] hover:text-[#6254E8] font-medium whitespace-nowrap"
            >
              Track Package
            </Link>
            <Link
              to="/admin"
              className="hidden md:inline-flex items-center gap-1 text-[#24243A] hover:text-[#6254E8] font-medium whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#6254E8]" aria-hidden="true" />
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Primary 3-Zone Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
        >
          <span className="w-9 h-9 rounded-lg bg-[#6254E8] text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <span className="font-display font-semibold text-base sm:text-lg text-[#24243A] tracking-tight">
            Smart Shopping Assistant
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/brands" className={navLinkClass}>
            Brands
          </NavLink>
          <NavLink to="/compare" className={navLinkClass}>
            Compare{compareIds.length > 0 ? ` (${compareIds.length})` : ''}
          </NavLink>
          <NavLink to="/coupons" className={navLinkClass}>
            Coupons
          </NavLink>
          <NavLink to="/ai-assistant" className={navLinkClass}>
            AI Advisor
          </NavLink>
          <NavLink to="/help" className={navLinkClass}>
            Help
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 rounded-lg text-[#73758A] hover:bg-[var(--theme-secondary)] hover:text-[var(--theme-accent-deep)] transition-colors"
          >
            <Heart className="w-5 h-5" aria-hidden="true" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded bg-[#24243A] text-white text-[10px] font-mono-num flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Smart Shopping Cart"
            className="relative p-2 rounded-lg text-[#73758A] hover:bg-[var(--theme-secondary)] hover:text-[var(--theme-accent-deep)] transition-colors"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {cartCount > 0 && (
              <span
                key={cartBounceTick}
                className={`absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded text-white text-[10px] font-mono-num flex items-center justify-center ${
                  cartBounceTick > 0 ? 'animate-badge-bounce' : ''
                }`}
                style={{ backgroundColor: activeCategoryTheme.accentDeep }}
              >
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <Link
                to="/dashboard"
                aria-label="Customer Dashboard and Notifications"
                className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E7F0] bg-[#F8F9FC] hover:bg-[#F2EFFF] text-sm font-medium text-[#24243A] whitespace-nowrap transition-colors"
              >
                <Bell className="w-4 h-4 text-[#6254E8]" aria-hidden="true" />
                <span>{user.name.split(' ')[0]}</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-[#6254E8] text-white text-[10px] font-mono-num">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#73758A] hover:text-[#24243A] hover:bg-[#F8F9FC] whitespace-nowrap cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-[#24243A] hover:bg-[#F8F9FC] whitespace-nowrap"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-lg text-sm font-medium bg-[#6254E8] text-white hover:bg-[#5144D4] transition-colors whitespace-nowrap"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-lg text-[#24243A] hover:bg-[#F8F9FC] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E7E7F0] bg-white px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {[
              { to: '/', label: 'Home' },
              { to: '/products', label: 'Products' },
              { to: '/brands', label: 'Brands Directory' },
              { to: '/compare', label: `Compare (${compareIds.length})` },
              { to: '/coupons', label: 'Coupons' },
              { to: '/orders', label: 'My Orders' },
              { to: '/tracking', label: 'Track Package' },
              { to: '/ai-assistant', label: 'AI Advisor' },
              { to: '/help', label: 'Help Center' },
              { to: '/profile', label: 'Profile & Addresses' },
              { to: '/admin', label: 'Admin Console' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#24243A] bg-[#F8F9FC] hover:bg-[#F2EFFF]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-[#E7E7F0] flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#F2EFFF] text-sm font-medium text-[#6254E8]"
                >
                  <User className="w-4 h-4" />
                  Dashboard ({user.name.split(' ')[0]})
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await logout();
                    navigate('/');
                  }}
                  className="px-3 py-2 rounded-lg border border-[#E7E7F0] text-sm font-medium text-[#73758A]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-3 py-2 rounded-lg border border-[#E7E7F0] text-sm font-medium text-[#24243A]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-3 py-2 rounded-lg bg-[#6254E8] text-sm font-medium text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
