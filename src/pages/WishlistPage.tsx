import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type { CatalogProductSummary } from '../types/ssa';
import { formatMoney } from '../utils/ssaLogic';
import { ProductImage } from '../components/ProductImage';

export function WishlistPage() {
  const {
    user,
    authReady,
    trackers,
    formatFromInr,
    addToCart,
    toggleWishlist,
    refreshUserCollections,
    showToast,
  } = useApp();
  const [products, setProducts] = useState<CatalogProductSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    ssaApi
      .getWishlist()
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  async function removeWish(pid: string) {
    const ok = await toggleWishlist(pid);
    if (ok) {
      setProducts((prev) => prev.filter((p) => p.id !== pid));
    }
  }

  async function removeTracker(id: string) {
    try {
      await ssaApi.deletePriceTracker(id);
      await refreshUserCollections();
      showToast('Price drop alert removed.', 'info');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  if (!authReady) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-14 px-4">
        <div className="max-w-5xl mx-auto h-56 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 text-center bg-white rounded-2xl border border-[#E7E7F0] p-10 space-y-4">
          <Heart className="w-10 h-10 text-[#6254E8] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold text-[#24243A]">
            Sign in to view your Wishlist &amp; Price Alerts
          </h1>
          <p className="text-sm text-[#73758A]">
            Save favorite items and receive automatic notifications when catalog prices hit your target.
          </p>
          <Link
            to="/login"
            state={{ from: '/wishlist' }}
            className="inline-block px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-[#F2EFFF]/70 via-[#F8F9FC] to-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A]">
            Wishlist &amp; Price Drop Alerts
          </h1>
          <p className="text-sm text-[#5F5E75] mt-1">
            Monitor saved items across marketplaces and manage target price notifications.
          </p>
        </div>

        {/* Saved Wishlist Products */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#25243A]">
            Saved Products ({products.length})
          </h2>
          {loading ? (
            <div className="h-48 rounded-xl bg-white border border-[#E4E2F0] animate-pulse" />
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-[#E4E2F0] bg-white p-8 text-center space-y-3">
              <p className="text-sm text-[#5F5E75]">You haven’t saved any products yet.</p>
              <Link to="/products" className="inline-block px-4 py-2 rounded-lg bg-[#4F46E5] text-white text-xs font-medium">
                Explore Catalog
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-[#E4E2F0] bg-white p-4 flex gap-4"
                >
                  <Link
                    to={`/products/${p.id}`}
                    className="w-24 h-24 rounded-lg overflow-hidden border border-[#E4E2F0] bg-[#F8F7FC] shrink-0"
                  >
                    <ProductImage src={p.images[0] || ''} alt={p.name} title={p.name} />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <Link
                        to={`/products/${p.id}`}
                        className="font-semibold text-sm text-[#25243A] hover:text-[#4F46E5] line-clamp-2"
                      >
                        {p.name}
                      </Link>
                      <div className="font-mono-num text-base font-semibold text-[#25243A] mt-1">
                        {formatFromInr(p.lowestPriceInr)}
                      </div>
                      <div className="text-[11px] text-[#5F5E75]">
                        Lowest on {p.bestMarketplaceName}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void addToCart(p.id, p.bestListingId)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#4F46E5] text-white text-xs font-medium cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${p.name} from wishlist`}
                        onClick={() => void removeWish(p.id)}
                        className="p-1.5 rounded-lg border border-[#E4E2F0] text-[#777789] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Active Price Drop Trackers */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#25243A] flex items-center gap-2">
            <BellRing className="w-5 h-5 text-[#4F46E5]" aria-hidden="true" />
            Active Price Alerts ({trackers.length})
          </h2>
          {trackers.length === 0 ? (
            <div className="rounded-xl border border-[#E4E2F0] bg-white p-8 text-sm text-[#5F5E75]">
              No active price alerts yet. Open any product detail page to set your target price.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trackers.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-xl border p-5 bg-white flex items-start justify-between gap-4 ${
                    t.triggered ? 'border-emerald-400 bg-[#DDF5EA]/35' : 'border-[#E4E2F0]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <Link
                      to={`/products/${t.productId}`}
                      className="font-semibold text-sm text-[#25243A] hover:text-[#4F46E5]"
                    >
                      {t.product?.name || t.productId}
                    </Link>
                    <div className="flex flex-wrap gap-3 text-xs font-mono-num">
                      <span>
                        Target: <strong>{formatMoney(t.targetPrice, t.currency)}</strong>
                      </span>
                      {t.currentBestPrice !== undefined && (
                        <span>
                          Current Best: <strong>{formatMoney(t.currentBestPrice, t.currency)}</strong>
                        </span>
                      )}
                    </div>
                    <div className="text-xs">
                      {t.triggered ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-medium">
                          Target Reached on {t.bestMarketplaceName}!
                        </span>
                      ) : (
                        <span className="text-[#5F5E75]">
                          Monitoring {t.bestMarketplaceName || 'verified listings'}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete price alert"
                    onClick={() => void removeTracker(t.id)}
                    className="p-2 rounded-lg text-[#777789] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
