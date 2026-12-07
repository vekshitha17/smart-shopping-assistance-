import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Tag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ssaApi } from '../services/api';
import type { Coupon } from '../types/ssa';
import { formatMoney } from '../utils/ssaLogic';

export function CouponsPage() {
  const { marketplaces, categories, showToast } = useApp();
  const [marketplaceId, setMarketplaceId] = useState('');
  const [category, setCategory] = useState('All');
  const [activeCoupons, setActiveCoupons] = useState<Array<Coupon & { expired: boolean }>>([]);
  const [expiredCoupons, setExpiredCoupons] = useState<Array<Coupon & { expired: boolean }>>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    ssaApi
      .getCoupons({
        marketplaceId: marketplaceId || undefined,
        category: category !== 'All' ? category : undefined,
      })
      .then((res) => {
        if (!active) return;
        setActiveCoupons(res.activeCoupons);
        setExpiredCoupons(res.expiredCoupons);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [marketplaceId, category]);

  function copyCode(cpn: Coupon) {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(cpn.code);
    }
    setCopiedId(cpn.id);
    showToast(`Copied coupon code ${cpn.code}.`, 'success');
    window.setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="bg-gradient-to-b from-[#F2EFFF] via-[#F8F9FC] to-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
              Verified Discounts, Bank Offers &amp; Promo Codes
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A] mt-1">
              Coupons &amp; Promotional Offers
            </h1>
            <p className="text-sm text-[#73758A] mt-1">
              Active codes are separated from expired deals with explicit verification labels, minimum spend, and payment rules.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter coupons by marketplace"
              value={marketplaceId}
              onChange={(e) => setMarketplaceId(e.target.value)}
              className="rounded-lg border border-[#E4E2F0] bg-white px-3 py-2 text-xs text-[#25243A]"
            >
              <option value="">All Marketplaces</option>
              {marketplaces.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter coupons by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-[#E4E2F0] bg-white px-3 py-2 text-xs text-[#25243A]"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Coupons */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#25243A]">
            Active Coupons ({activeCoupons.length})
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-56 rounded-xl bg-white border border-[#E4E2F0] animate-pulse" />
              ))}
            </div>
          ) : activeCoupons.length === 0 ? (
            <div className="rounded-xl border border-[#E4E2F0] bg-white p-8 text-sm text-[#5F5E75]">
              No active coupons match the selected marketplace/category filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeCoupons.map((cpn) => {
                const mp = marketplaces.find((m) => m.id === cpn.marketplaceId);
                return (
                  <div
                    key={cpn.id}
                    className="rounded-xl border border-[#E4E2F0] bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#25243A]">{cpn.marketplaceName}</span>
                        <span
                          className={`px-2 py-0.5 rounded font-medium ${
                            cpn.verificationStatus === 'verified'
                              ? 'bg-[#DDF5EA] text-emerald-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {cpn.verificationStatus === 'verified' ? 'Verified' : 'Unverified'}
                        </span>
                      </div>

                      <h3 className="font-sans font-semibold text-base text-[#25243A]">
                        {cpn.title}
                      </h3>
                      <p className="text-xs text-[#5F5E75] leading-relaxed">{cpn.description}</p>

                      <dl className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F1EFF9] text-[11px]">
                        <div>
                          <dt className="text-[#777789]">Minimum Order</dt>
                          <dd className="font-mono-num font-medium text-[#25243A]">
                            {formatMoney(cpn.minimumOrder, cpn.currency)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#777789]">Max Discount</dt>
                          <dd className="font-mono-num font-medium text-[#25243A]">
                            {formatMoney(cpn.maximumDiscount, cpn.currency)}
                          </dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="text-[#777789]">Payment Terms</dt>
                          <dd className="text-[#25243A]">{cpn.paymentConditions}</dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="text-[#777789]">Valid Until</dt>
                          <dd className="font-mono-num text-[#25243A]">
                            {new Date(cpn.expiryDate).toLocaleDateString('en-IN')}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#EFEFF8]">
                      <button
                        type="button"
                        onClick={() => copyCode(cpn)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#E9E2FF] text-[#25243A] font-mono-num text-xs font-semibold hover:bg-[#DDD3FF] cursor-pointer"
                      >
                        {copiedId === cpn.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                            Copied {cpn.code}
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                            {cpn.code}
                          </>
                        )}
                      </button>
                      {mp?.website && (
                        <a
                          href={mp.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E4E2F0] text-xs font-medium text-[#4F46E5] hover:bg-[#F3F1FA] whitespace-nowrap"
                        >
                          Shop Now
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Expired Coupons Archive */}
        {expiredCoupons.length > 0 && (
          <section className="space-y-3 pt-4">
            <h2 className="font-display text-xl font-semibold text-[#5F5E75]">
              Expired Coupons Archive ({expiredCoupons.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-75">
              {expiredCoupons.map((cpn) => (
                <div
                  key={cpn.id}
                  className="rounded-xl border border-[#E4E2F0] bg-white/80 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#5F5E75]">{cpn.marketplaceName}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-medium">
                      Expired
                    </span>
                  </div>
                  <div className="font-semibold text-sm text-[#484760]">{cpn.title}</div>
                  <div className="inline-flex items-center gap-1 font-mono-num text-xs text-[#777789] line-through">
                    <Tag className="w-3 h-3" aria-hidden="true" />
                    {cpn.code}
                  </div>
                  <p className="text-[11px] text-[#777789]">
                    Expired on {new Date(cpn.expiryDate).toLocaleDateString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
