import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Check,
  Heart,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type { OrderRecord } from '../types/ssa';
import { formatMoney } from '../utils/ssaLogic';

export function DashboardPage() {
  const {
    user,
    authReady,
    cart,
    addresses,
    wishlistIds,
    trackers,
    notifications,
    unreadCount,
    refreshUserCollections,
    showToast,
  } = useApp();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    if (!authReady || !user) return;
    Promise.all([ssaApi.getOrders(), ssaApi.me()])
      .then(([ordRes, meRes]) => {
        setOrders(ordRes.orders);
        setRecentSearches(meRes.recentSearches || []);
      })
      .catch(() => {});
  }, [authReady, user]);

  async function markRead(id: string) {
    try {
      await ssaApi.markNotificationRead(id);
      await refreshUserCollections();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function deleteNotif(id: string) {
    try {
      await ssaApi.deleteNotification(id);
      await refreshUserCollections();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  if (!authReady) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-14 px-4">
        <div className="max-w-5xl mx-auto h-64 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 text-center bg-white rounded-2xl border border-[#E7E7F0] p-10 space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#24243A]">
            Sign in to open your Dashboard
          </h1>
          <Link
            to="/login"
            state={{ from: '/dashboard' }}
            className="inline-block px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-[#E7E7F0] p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
              Customer Account Hub
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#24243A] mt-0.5">
              Welcome back, {user.name}
            </h1>
            <p className="text-xs text-[#73758A] mt-1">
              @{user.username} · {user.email} · {user.country} ({user.preferredCurrency}) ·{' '}
              {addresses.length} saved {addresses.length === 1 ? 'address' : 'addresses'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] text-xs font-semibold text-[#24243A] hover:border-[#6254E8]"
            >
              <Package className="w-3.5 h-3.5 text-[#6254E8]" aria-hidden="true" />
              My Orders
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] text-xs font-semibold text-[#24243A] hover:border-[#6254E8]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#6254E8]" aria-hidden="true" />
              Profile &amp; Addresses
            </Link>
            <Link
              to="/ai-assistant"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6254E8] text-white text-xs font-semibold hover:bg-[#5144D4]"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Ask AI Advisor
            </Link>
          </div>
        </div>

        {/* Stat Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Smart Cart Items',
              value: cart.reduce((s, i) => s + i.quantity, 0),
              to: '/cart',
              bg: 'bg-[#F2EFFF]',
              icon: ShoppingBag,
            },
            {
              label: 'Wishlist Saved',
              value: wishlistIds.length,
              to: '/wishlist',
              bg: 'bg-white',
              icon: Heart,
            },
            {
              label: 'Active Price Alerts',
              value: trackers.length,
              to: '/wishlist',
              bg: 'bg-[#EEF4FF]',
              icon: Bell,
            },
            {
              label: 'My Orders',
              value: orders.length,
              to: '/orders',
              bg: 'bg-white',
              icon: Package,
            },
          ].map(({ label, value, to, bg, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              className={`rounded-2xl border border-[#E7E7F0] ${bg} p-5 flex items-center justify-between hover:border-[#6254E8] transition-colors`}
            >
              <div>
                <div className="font-mono-num text-3xl font-semibold text-[#24243A]">{value}</div>
                <div className="text-xs font-medium text-[#73758A] mt-1">{label}</div>
              </div>
              <Icon className="w-6 h-6 text-[#6254E8]" aria-hidden="true" />
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Notifications Feed */}
          <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#24243A]">
                Notifications ({unreadCount} unread)
              </h2>
            </div>

            {notifications.length === 0 ? (
              <p className="text-sm text-[#73758A]">No notifications yet.</p>
            ) : (
              <div className="space-y-2.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-4 flex items-start justify-between gap-3 ${
                      n.read ? 'bg-white border-[#E7E7F0]' : 'bg-[#F2EFFF]/60 border-[#D4CEFA]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-sm font-semibold text-[#24243A]">{n.title}</div>
                      <p className="text-xs text-[#73758A] leading-relaxed">{n.message}</p>
                      <div className="text-[11px] font-mono-num text-[#73758A]">
                        {new Date(n.createdAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {!n.read && (
                        <button
                          type="button"
                          aria-label="Mark notification read"
                          onClick={() => void markRead(n.id)}
                          className="p-1.5 rounded-lg bg-white border border-[#E7E7F0] text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Delete notification"
                        onClick={() => void deleteNotif(n.id)}
                        className="p-1.5 rounded-lg text-[#73758A] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Orders & Searches */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[#24243A]">
                  Recent Orders
                </h2>
                <Link to="/orders" className="text-xs font-semibold text-[#6254E8] hover:underline">
                  View all →
                </Link>
              </div>
              {orders.length === 0 ? (
                <p className="text-xs text-[#73758A]">No orders recorded yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {orders.slice(0, 4).map((ord) => (
                    <Link
                      key={ord.id}
                      to={`/orders/${encodeURIComponent(ord.id)}/confirmation`}
                      className="block rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] p-3 hover:border-[#6254E8]"
                    >
                      <div className="flex justify-between text-xs">
                        <span className="font-mono-num font-semibold text-[#6254E8]">{ord.id}</span>
                        <span className="font-mono-num font-semibold text-[#24243A]">
                          {formatMoney(ord.totalAmount, ord.currency)}
                        </span>
                      </div>
                      <div className="text-xs text-[#73758A] mt-1 capitalize">
                        {ord.marketplaceName} · {ord.paymentMethod.toUpperCase()} ·{' '}
                        {ord.orderStatus.replace(/_/g, ' ')}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {recentSearches.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#24243A] flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#6254E8]" /> Recent Searches
                </h2>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <Link
                      key={term}
                      to={`/products?q=${encodeURIComponent(term)}`}
                      className="px-3 py-1 rounded-lg bg-[#F2EFFF] border border-[#E7E7F0] text-xs text-[#24243A] hover:border-[#6254E8]"
                    >
                      {term}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
