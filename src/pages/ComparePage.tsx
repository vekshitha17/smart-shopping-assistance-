import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Plus, Search, Sparkles, Star, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type { CatalogProductSummary, ProductComparisonAnalysis } from '../types/ssa';
import { formatMoney } from '../utils/ssaLogic';
import { ProductImage } from '../components/ProductImage';

export function ComparePage() {
  const { compareIds, setCompareIds, country, currency, addToCart, showToast, setActiveThemeCategory } = useApp();
  const [catalog, setCatalog] = useState<CatalogProductSummary[]>([]);
  const [pickerQuery, setPickerQuery] = useState('');
  const [analyses, setAnalyses] = useState<ProductComparisonAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiVerdict, setAiVerdict] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setActiveThemeCategory('compare');
  }, [setActiveThemeCategory]);

  useEffect(() => {
    let active = true;
    const trimmed = pickerQuery.trim();
    const timer = window.setTimeout(() => {
      if (trimmed.length >= 2) {
        ssaApi
          .searchProducts(trimmed, 40)
          .then((res) => {
            if (active) setCatalog(res.products);
          })
          .catch(() => {});
      } else {
        ssaApi
          .listProducts({ limit: 60, sort: 'best_value' })
          .then((res) => {
            if (active) setCatalog(res.products);
          })
          .catch(() => {});
      }
    }, 150);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [pickerQuery]);

  useEffect(() => {
    if (compareIds.length < 2) {
      setAnalyses([]);
      return;
    }
    let active = true;
    setLoading(true);
    ssaApi
      .compareMultiple(compareIds, currency, country)
      .then((res) => {
        if (active) setAnalyses(res.comparisons);
      })
      .catch((err) => {
        if (active) showToast(extractApiError(err), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [compareIds, currency, country, showToast]);

  async function runAiComparison() {
    if (compareIds.length < 2) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await ssaApi.aiCompare(compareIds, currency);
      setAiVerdict(res.reply);
    } catch (err) {
      setAiError(extractApiError(err));
    } finally {
      setAiLoading(false);
    }
  }

  function addProductToCompare(id: string) {
    if (!id || compareIds.includes(id)) return;
    if (compareIds.length >= 4) {
      showToast('Maximum 4 products can be compared simultaneously.', 'error');
      return;
    }
    setCompareIds([...compareIds, id]);
    setAiVerdict(null);
  }

  function removeFromCompare(id: string) {
    setCompareIds(compareIds.filter((c) => c !== id));
    setAiVerdict(null);
  }

  const allSpecKeys = Array.from(
    new Set(analyses.flatMap((a) => Object.keys(a.product.specifications))),
  );

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
              Side-by-Side Product &amp; Marketplace Matrix
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A] mt-1">
              Compare Products Everywhere
            </h1>
            <p className="text-sm text-[#73758A] mt-1">
              Clean neutral comparison workspace for 2 to 4 products across lowest demonstration catalog totals, seller reliability, delivery speed, and technical specs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#73758A] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search 1,500+ products..."
                aria-label="Search products to add to compare"
                className="rounded-xl border border-[#E7E7F0] bg-white pl-8 pr-3 py-2 text-xs text-[#24243A] w-48 focus:outline-none focus:border-[#6254E8]"
              />
            </div>
            <select
              aria-label="Add product to comparison"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  addProductToCompare(e.target.value);
                  e.target.value = '';
                }
              }}
              className="rounded-xl border border-[#E7E7F0] bg-white px-3 py-2 text-xs text-[#24243A] max-w-[260px]"
            >
              <option value="">
                + Add from {pickerQuery.trim() ? `${catalog.length} matches` : 'top products'}...
              </option>
              {catalog
                .filter((p) => !compareIds.includes(p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.brand})
                  </option>
                ))}
            </select>

            <button
              type="button"
              disabled={compareIds.length < 2 || aiLoading}
              onClick={() => void runAiComparison()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6254E8] text-white text-xs font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {aiLoading ? 'Generating AI Summary...' : 'Gemini AI Comparison Summary'}
            </button>
          </div>
        </div>

        {/* Selected Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {compareIds.map((pid) => {
            const p = catalog.find((item) => item.id === pid);
            return (
              <span
                key={pid}
                className="inline-flex items-center gap-2 bg-white border border-[#D8D3EE] px-3 py-1.5 rounded-lg text-xs font-medium text-[#25243A]"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                {p?.name || pid}
                <button
                  type="button"
                  aria-label={`Remove ${p?.name || pid}`}
                  onClick={() => removeFromCompare(pid)}
                  className="text-[#777789] hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            );
          })}
          {compareIds.length < 2 && (
            <span className="text-xs text-[#5F5E75] inline-flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Select at least 2 products to display the matrix.
            </span>
          )}
        </div>

        {aiError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {aiError}
          </div>
        )}

        {aiVerdict && (
          <div className="rounded-2xl border border-[#D8D3EE] bg-white p-6 space-y-2 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Gemini Verified Side-by-Side Verdict
            </div>
            <div className="text-sm text-[#25243A] whitespace-pre-wrap leading-relaxed">
              {aiVerdict}
            </div>
          </div>
        )}

        {loading ? (
          <div className="h-96 rounded-2xl bg-white border border-[#E4E2F0] animate-pulse" />
        ) : analyses.length >= 2 ? (
          <div className="overflow-x-auto rounded-2xl border border-[#E4E2F0] bg-white shadow-xs">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#E4E2F0] bg-[#F8F7FC]">
                  <th className="py-4 px-4 w-48 text-xs font-semibold uppercase tracking-wider text-[#5F5E75]">
                    Comparison Metric
                  </th>
                  {analyses.map((a) => (
                    <th key={a.product.id} className="py-4 px-4 align-top">
                      <div className="space-y-2.5">
                        <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#E4E2F0] bg-[#F8F7FC]">
                          <ProductImage
                            src={a.product.images[0] || ''}
                            alt={a.product.name}
                            title={a.product.name}
                            category={a.product.category}
                          />
                        </div>
                        <Link
                          to={`/products/${a.product.id}`}
                          className="font-sans font-semibold text-sm text-[#25243A] hover:text-[#4F46E5] block"
                        >
                          {a.product.name}
                        </Link>
                        <div className="text-xs text-[#5F5E75]">
                          {a.product.brand} · {a.product.category}
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFF8] text-xs">
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-[#484760] bg-[#FAF9FE]">
                    Lowest Verified Total ({currency})
                  </td>
                  {analyses.map((a) => {
                    const top = a.listings[0];
                    return (
                      <td key={a.product.id} className="py-3.5 px-4 font-mono-num">
                        {top ? (
                          <div className="space-y-1">
                            <div className="text-base font-semibold text-[#25243A]">
                              {formatMoney(top.convertedTotal, currency)}
                            </div>
                            <div className="text-[11px] text-[#5F5E75]">{top.marketplaceName}</div>
                          </div>
                        ) : (
                          'N/A'
                        )}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="py-3.5 px-4 font-semibold text-[#484760] bg-[#FAF9FE]">
                    Best Overall Value Pick
                  </td>
                  {analyses.map((a) => (
                    <td key={a.product.id} className="py-3.5 px-4 text-[#25243A]">
                      {a.bestOverallValue ? (
                        <div>
                          <div className="font-semibold text-[#4F46E5]">
                            {a.bestOverallValue.marketplaceName}
                          </div>
                          <div className="text-[11px] text-[#5F5E75] mt-0.5">
                            {a.bestOverallValue.reason}
                          </div>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="py-3.5 px-4 font-semibold text-[#484760] bg-[#FAF9FE]">
                    Top Listing Rating
                  </td>
                  {analyses.map((a) => {
                    const top = a.listings[0];
                    return (
                      <td key={a.product.id} className="py-3.5 px-4 font-mono-num">
                        {top ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#25243A]">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                            {top.rating.toFixed(1)} ({top.reviewCount.toLocaleString()})
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="py-3.5 px-4 font-semibold text-[#484760] bg-[#FAF9FE]">
                    Fastest Delivery
                  </td>
                  {analyses.map((a) => (
                    <td key={a.product.id} className="py-3.5 px-4 text-[#25243A]">
                      {a.bestDelivery
                        ? `${a.bestDelivery.marketplaceName} — ${a.bestDelivery.reason}`
                        : '—'}
                    </td>
                  ))}
                </tr>

                {allSpecKeys.map((specKey) => (
                  <tr key={specKey}>
                    <td className="py-3 px-4 font-medium text-[#5F5E75] bg-[#FAF9FE]">
                      {specKey}
                    </td>
                    {analyses.map((a) => (
                      <td key={a.product.id} className="py-3 px-4 text-[#25243A]">
                        {a.product.specifications[specKey] || '—'}
                      </td>
                    ))}
                  </tr>
                ))}

                <tr>
                  <td className="py-4 px-4 font-semibold text-[#484760] bg-[#FAF9FE]">
                    Actions
                  </td>
                  {analyses.map((a) => (
                    <td key={a.product.id} className="py-4 px-4">
                      <div className="flex flex-wrap gap-2">
                        {a.listings[0] && (
                          <button
                            type="button"
                            onClick={() => void addToCart(a.product.id, a.listings[0].id)}
                            className="px-3 py-1.5 rounded-lg bg-[#4F46E5] text-white text-xs font-medium hover:bg-[#4338CA] cursor-pointer"
                          >
                            Add Best Offer
                          </button>
                        )}
                        <Link
                          to={`/products/${a.product.id}`}
                          className="px-3 py-1.5 rounded-lg border border-[#E4E2F0] text-xs font-medium text-[#25243A] hover:bg-[#F3F1FA]"
                        >
                          All {a.listings.length} Stores
                        </Link>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E4E2F0] bg-white p-10 text-center space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#25243A]">
              Pick at least 2 products to compare
            </h2>
            <p className="text-sm text-[#5F5E75]">
              Use the dropdown above or click the Compare icon on any product card.
            </p>
            <Link
              to="/products"
              className="inline-block px-4 py-2 rounded-lg bg-[#4F46E5] text-white text-sm font-medium"
            >
              Browse Catalog
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
