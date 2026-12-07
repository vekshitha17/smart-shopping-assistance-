import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  BellPlus,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  Info,
  Maximize2,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type { CurrencyRates, ProductComparisonAnalysis, ProductReviewSummary } from '../types/ssa';
import { formatMoney } from '../utils/ssaLogic';
import { slugifyBrand } from '../utils/categoryThemes';
import { ProductImage } from '../components/ProductImage';
import { PriceHistoryChart } from '../components/PriceHistoryChart';
import { ProductReviewsSection } from '../components/ProductReviewsSection';

const ANGLE_LABELS = ['Primary View', '3/4 Angle', 'Detail & Specs', 'Retail Box'];
const ANGLE_SHORT_LABELS = ['Front', 'Angle', 'Specs', 'Box'];

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    country,
    currency,
    rates,
    user,
    wishlistIds,
    compareIds,
    addToCart,
    toggleWishlist,
    toggleCompare,
    refreshUserCollections,
    showToast,
    activeCategoryTheme,
    setActiveThemeCategory,
  } = useApp();

  const [analysis, setAnalysis] = useState<ProductComparisonAnalysis | null>(null);
  const [liveRates, setLiveRates] = useState<CurrencyRates>(rates);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [savingAlert, setSavingAlert] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [customerReviewSummary, setCustomerReviewSummary] = useState<ProductReviewSummary | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);
    setActiveImageIndex(0);
    setZoomOpen(false);
    setCustomerReviewSummary(null);
    ssaApi
      .getProductDetail(id, currency, country)
      .then((res) => {
        if (!active) return;
        setAnalysis(res.analysis);
        setLiveRates(res.rates);
        setActiveThemeCategory(res.analysis.product.category);
        setSelectedVariant(res.analysis.product.variants[0]?.label || 'Standard');
        const bestTotal = res.analysis.listings[0]?.convertedTotal;
        if (bestTotal) {
          setTargetPrice(String(Math.max(1, Math.round(bestTotal * 0.92))));
        }
      })
      .catch((err) => {
        if (active) setError(extractApiError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, currency, country, setActiveThemeCategory]);

  async function handleSetPriceAlert(e: React.FormEvent) {
    e.preventDefault();
    if (!analysis) return;
    if (!user) {
      showToast('Sign in to create a target price drop alert.', 'error');
      return;
    }
    const val = Number(targetPrice);
    if (!Number.isFinite(val) || val <= 0) {
      showToast('Enter a valid positive target price.', 'error');
      return;
    }
    setSavingAlert(true);
    try {
      await ssaApi.savePriceTracker({
        productId: analysis.product.id,
        targetPrice: val,
        currency,
      });
      await refreshUserCollections();
      showToast(`Price alert set at ${formatMoney(val, currency)}.`, 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSavingAlert(false);
    }
  }

  async function handleAiAnalyze() {
    if (!analysis) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await ssaApi.aiCompare([analysis.product.id], currency);
      setAiSummary(res.reply);
    } catch (err) {
      setAiError(extractApiError(err));
    } finally {
      setAiLoading(false);
    }
  }

  async function handleBuyNow(listingId: string, variantLabel: string) {
    if (!analysis) return;
    const ok = await addToCart(analysis.product.id, listingId, variantLabel);
    if (ok) {
      if (user) {
        navigate('/checkout');
      } else {
        navigate('/login', { state: { from: '/checkout', message: 'Please sign in or register to proceed to checkout. Your cart item is saved.' } });
      }
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-96 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-[#24243A]">
          {error || 'Product not found'}
        </h1>
        <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6254E8] hover:underline">
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  const { product, listings } = analysis;
  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const isDemo = product.dataSource !== 'verified_partner';

  const galleryImages = product.images.length > 0 ? product.images : [''];
  const safeImageIndex = Math.min(activeImageIndex, Math.max(0, galleryImages.length - 1));
  const activeImageSrc = galleryImages[safeImageIndex] || '';
  const activeAngleLabel = ANGLE_LABELS[safeImageIndex] || `View ${safeImageIndex + 1}`;

  return (
    <div className="min-h-screen pb-16 theme-surface-transition">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#73758A]">
          <Link to="/products" className="hover:text-[var(--theme-accent-deep)] inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Products
          </Link>
          <span>/</span>
          <Link
            to={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-[var(--theme-accent-deep)]"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#24243A] font-medium truncate">{product.name}</span>
        </div>

        {/* Demonstration Catalog Disclosure */}
        {isDemo && (
          <div
            className="rounded-xl border px-4 py-3 flex items-center gap-2.5 text-xs text-[#24243A] theme-surface-transition"
            style={{ backgroundColor: activeCategoryTheme.secondary, borderColor: activeCategoryTheme.border }}
          >
            <Info className="w-4 h-4 shrink-0" style={{ color: activeCategoryTheme.accentDeep }} aria-hidden="true" />
            <span>
              <strong>Demonstration Catalog Listing:</strong> Prices and availability shown below are reference demonstration entries for multi-store comparison, not live marketplace feeds.
            </span>
          </div>
        )}

        {/* Top Overview Card */}
        <div className="bg-white rounded-2xl border border-[var(--theme-border)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 shadow-xs">
          {/* Interactive Multi-Angle Image Gallery */}
          <div className="lg:col-span-5 space-y-3">
            <div
              className="relative aspect-[4/3] rounded-xl overflow-hidden border group"
              style={{ borderColor: activeCategoryTheme.border, backgroundColor: activeCategoryTheme.bg }}
            >
              <ProductImage
                src={activeImageSrc}
                alt={`${product.name} — ${activeAngleLabel}`}
                title={product.name}
                category={product.category}
              />

              {/* Angle Label + Zoom Button */}
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/90 backdrop-blur-xs border border-[#E7E7F0] text-[11px] font-medium text-[#24243A]">
                {activeAngleLabel}
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom product photograph"
                className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 backdrop-blur-xs border border-[#E7E7F0] text-[#24243A] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex(
                        (safeImageIndex - 1 + galleryImages.length) % galleryImages.length,
                      )
                    }
                    aria-label="Previous product angle"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#E7E7F0] text-[#24243A] flex items-center justify-center shadow-xs hover:bg-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageIndex((safeImageIndex + 1) % galleryImages.length)}
                    aria-label="Next product angle"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#E7E7F0] text-[#24243A] flex items-center justify-center shadow-xs hover:bg-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {galleryImages.length > 1 && (
              <div
                className="grid grid-cols-4 gap-2.5"
                role="tablist"
                aria-label="Product viewing angles"
              >
                {galleryImages.slice(0, 4).map((imgUrl, idx) => {
                  const isActive = idx === safeImageIndex;
                  const label = ANGLE_LABELS[idx] || `View ${idx + 1}`;
                  const shortLabel = ANGLE_SHORT_LABELS[idx] || `View ${idx + 1}`;
                  return (
                    <button
                      key={`${product.id}-angle-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show ${label}`}
                      onClick={() => setActiveImageIndex(idx)}
                      className="group relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer text-left"
                      style={{
                        borderColor: isActive ? activeCategoryTheme.accentDeep : '#E7E7F0',
                        backgroundColor: activeCategoryTheme.bg,
                      }}
                    >
                      <ProductImage
                        src={imgUrl}
                        alt={`${product.name} ${label} thumbnail`}
                        title={product.name}
                        category={product.category}
                      />
                      <span
                        className={`absolute inset-x-0 bottom-0 text-[10px] font-medium px-1.5 py-0.5 text-center truncate transition-colors ${
                          isActive
                            ? 'bg-[#24243A]/85 text-white'
                            : 'bg-white/90 text-[#24243A] group-hover:bg-white'
                        }`}
                      >
                        {shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#73758A]">
                <Link
                  to={`/brands/${slugifyBrand(product.brand)}`}
                  className="font-semibold uppercase tracking-wider hover:underline"
                  style={{ color: activeCategoryTheme.accentDeep }}
                >
                  {product.brand}
                </Link>
                <span>·</span>
                <span className="font-mono-num">Model: {product.modelNumber}</span>
                <span>·</span>
                <span className="font-mono-num">SKU: {product.identifiers.sku}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A] leading-tight">
                {product.name}
              </h1>

              {/* Customer Review Summary & Jump Anchor */}
              <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs">
                {customerReviewSummary && customerReviewSummary.totalReviews > 0 ? (
                  <a
                    href="#customer-reviews"
                    className="inline-flex items-center gap-1.5 font-medium text-[#24243A] hover:underline"
                  >
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 font-mono-num font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      {customerReviewSummary.averageRating.toFixed(1)}
                    </span>
                    <span className="text-[#73758A]">
                      {customerReviewSummary.totalReviews}{' '}
                      {customerReviewSummary.totalReviews === 1 ? 'Customer Review' : 'Customer Reviews'}
                    </span>
                  </a>
                ) : (
                  <a
                    href="#customer-reviews"
                    className="inline-flex items-center gap-1.5 text-[#73758A] hover:text-[#24243A] hover:underline"
                  >
                    <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    No customer reviews yet — Write the first review
                  </a>
                )}
              </div>
            </div>

            <p className="text-sm text-[#73758A] leading-relaxed">{product.description}</p>

            {/* Variant Selector */}
            {product.variants.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#73758A]">
                  Available Variants
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v.label)}
                      className="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors"
                      style={
                        selectedVariant === v.label
                          ? {
                              backgroundColor: activeCategoryTheme.secondary,
                              borderColor: activeCategoryTheme.accent,
                              color: activeCategoryTheme.accentDeep,
                            }
                          : {
                              backgroundColor: '#FFFFFF',
                              borderColor: '#E7E7F0',
                              color: '#73758A',
                            }
                      }
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {listings[0] && (
                <>
                  <button
                    type="button"
                    onClick={() => void addToCart(product.id, listings[0].id, selectedVariant)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer"
                    style={{ backgroundColor: activeCategoryTheme.accentDeep }}
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    Add Best Offer ({formatMoney(listings[0].convertedTotal, currency)})
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleBuyNow(listings[0].id, selectedVariant)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#24243A] text-white text-sm font-medium hover:bg-[#353554] cursor-pointer"
                  >
                    Proceed to Checkout
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-sm font-medium cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#F2EFFF] border-[#6254E8]/40 text-[#6254E8]'
                    : 'bg-white border-[#E7E7F0] text-[#24243A] hover:bg-[#F8F9FC]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                {isWishlisted ? 'Saved' : 'Wishlist'}
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-sm font-medium cursor-pointer ${
                  isCompared
                    ? 'bg-[#EEF4FF] border-[#6254E8]/40 text-[#6254E8]'
                    : 'bg-white border-[#E7E7F0] text-[#24243A] hover:bg-[#F8F9FC]'
                }`}
              >
                <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                {isCompared ? 'In Compare' : 'Compare'}
              </button>
              <button
                type="button"
                onClick={() => void handleAiAnalyze()}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#F2EFFF] text-[#6254E8] text-sm font-medium hover:bg-[#E6E0FF] disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                {aiLoading ? 'Analyzing...' : 'AI Verdict'}
              </button>
            </div>

            {/* Price Drop Alert */}
            <form
              onSubmit={handleSetPriceAlert}
              className="rounded-xl bg-[#F8F9FC] border border-[#E7E7F0] p-4 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#24243A] shrink-0">
                <BellPlus className="w-4 h-4 text-[#6254E8]" aria-hidden="true" />
                Set Target Price Alert ({currency}):
              </div>
              <input
                type="number"
                min={1}
                step="any"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                aria-label="Target price alert amount"
                className="w-36 rounded-lg border border-[#E7E7F0] bg-white px-3 py-1.5 text-sm font-mono-num"
              />
              <button
                type="submit"
                disabled={savingAlert}
                className="px-4 py-1.5 rounded-lg bg-[#24243A] text-white text-xs font-medium hover:bg-[#353554] disabled:opacity-60 cursor-pointer"
              >
                {savingAlert ? 'Saving...' : 'Track Price'}
              </button>
            </form>

            {aiError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                {aiError}
              </div>
            )}
            {aiSummary && (
              <div className="rounded-xl border border-[#E7E7F0] bg-[#F2EFFF]/70 p-5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  AI Product Analysis
                </div>
                <div className="text-sm text-[#24243A] whitespace-pre-wrap leading-relaxed">
                  {aiSummary}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Multi-Factor Recommendations */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#24243A]">
            Multi-Factor Purchase Recommendations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {[
              { label: 'Lowest Total', rec: analysis.lowestVerifiedTotal, bg: 'bg-[#F2EFFF]' },
              { label: 'Best Overall Value', rec: analysis.bestOverallValue, bg: 'bg-[#EEF4FF]' },
              { label: 'Best Rated', rec: analysis.bestRated, bg: 'bg-white' },
              { label: 'Fastest Delivery', rec: analysis.bestDelivery, bg: 'bg-white' },
              { label: 'Biggest Discount', rec: analysis.biggestVerifiedDiscount, bg: 'bg-white' },
            ].map(({ label, rec, bg }) => (
              <div key={label} className={`rounded-xl border border-[#E7E7F0] ${bg} p-4 space-y-1.5`}>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6254E8]">
                  {label}
                </div>
                <div className="font-semibold text-sm text-[#24243A]">
                  {rec ? rec.marketplaceName : 'Not available'}
                </div>
                <p className="text-xs text-[#73758A] leading-relaxed">
                  {rec ? rec.reason : 'No qualifying active listing found.'}
                </p>
              </div>
            ))}
          </div>
        </section>

        {analysis.hasVariantWarnings && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Variant Mismatch Notice:</strong> One or more marketplace listings below match a different variant (storage, color, or size) than the primary variant. Check the Variant column carefully before purchasing.
            </div>
          </div>
        )}

        {/* Multi-Store Comparison Table */}
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#24243A]">
              Compare Across {listings.length} Shopping Websites
            </h2>
            <p className="text-xs text-[#73758A] mt-0.5">
              Totals converted to <strong className="font-mono-num text-[#24243A]">{currency}</strong> ({liveRates.source === 'live-api' ? 'live exchange rates' : 'reference exchange rates'}). International listings clearly flag customs/tax estimates and COD restrictions.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E7E7F0] bg-white">
            <table className="w-full text-left border-collapse min-w-[980px]">
              <thead>
                <tr className="bg-[#F8F9FC] border-b border-[#E7E7F0] text-[11px] font-semibold uppercase tracking-wider text-[#73758A]">
                  <th className="py-3 px-4">Marketplace &amp; Seller</th>
                  <th className="py-3 px-3">Variant</th>
                  <th className="py-3 px-3">Base Price</th>
                  <th className="py-3 px-3">Shipping &amp; Tax</th>
                  <th className="py-3 px-3">Total ({currency})</th>
                  <th className="py-3 px-3">Rating</th>
                  <th className="py-3 px-3">Delivery &amp; COD</th>
                  <th className="py-3 px-3">Stock &amp; Source</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E7F0] text-xs">
                {listings.map((item) => {
                  const isLowest = analysis.lowestVerifiedTotal?.listingId === item.id;
                  const isBestValue = analysis.bestOverallValue?.listingId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-[#F8F9FC]">
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-semibold text-sm text-[#24243A] flex items-center gap-1.5">
                          {item.marketplaceName}
                          {item.isInternational && (
                            <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                              {item.marketplaceCountry}
                            </span>
                          )}
                        </div>
                        <div className="text-[#73758A] mt-0.5">
                          Seller: {item.seller} ({item.sellerReliabilityScore.toFixed(1)}/5)
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {isLowest && (
                            <span className="px-1.5 py-0.5 rounded bg-[#EEF4FF] text-[#6254E8] text-[10px] font-semibold">
                              Lowest Total
                            </span>
                          )}
                          {isBestValue && (
                            <span className="px-1.5 py-0.5 rounded bg-[#F2EFFF] text-[#6254E8] text-[10px] font-semibold">
                              Best Value ({item.valueScore})
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-top">
                        <div className="text-[#24243A] font-medium">{item.variantLabel}</div>
                        {item.variantWarning && (
                          <div className="mt-1 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                            Variant differs
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 align-top font-mono-num">
                        <div className="font-semibold text-[#24243A]">
                          {formatMoney(item.price, item.currency)}
                        </div>
                        {item.discountPct > 0 && (
                          <div className="text-[11px] text-[#73758A] line-through">
                            {formatMoney(item.originalPrice, item.currency)}
                          </div>
                        )}
                        {item.discountPct > 0 && (
                          <div className="text-[11px] text-emerald-700 font-medium">
                            Save {item.discountPct}%
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 align-top">
                        <div className="font-mono-num text-[#24243A]">
                          {item.shippingCost === 0
                            ? 'Free shipping'
                            : formatMoney(item.convertedShipping, currency)}
                        </div>
                        <div className="text-[11px] text-[#73758A] mt-0.5">{item.taxNote}</div>
                        {item.landedCostEstimate && (
                          <div className="text-[10px] text-amber-800 mt-1">
                            {item.landedCostNote}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 align-top font-mono-num">
                        <div className="text-sm font-semibold text-[#24243A]">
                          {formatMoney(item.convertedTotal, currency)}
                        </div>
                        <div className="text-[10px] text-[#73758A] mt-0.5">
                          {item.landedCostEstimate ? 'Landed estimate' : 'Reference total'}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-top font-mono-num">
                        <div className="inline-flex items-center gap-1 text-[#24243A] font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                          {item.rating.toFixed(1)}
                        </div>
                        <div className="text-[11px] text-[#73758A]">
                          {item.reviewCount.toLocaleString()} reviews
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-top">
                        <div className="text-[#24243A] font-medium">{item.deliveryLabel}</div>
                        <div className="text-[11px] text-[#73758A] mt-0.5">
                          {item.returnPolicyDays}-day returns
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium">
                          <Truck className="w-3 h-3 text-[#6254E8]" aria-hidden="true" />
                          {item.codEligible === false ? (
                            <span className="text-amber-800">Prepaid Only (No COD)</span>
                          ) : (
                            <span className="text-emerald-700">COD Eligible</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-top">
                        <div
                          className={`font-medium ${
                            item.availability === 'in_stock'
                              ? 'text-emerald-700'
                              : item.availability === 'limited'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                          }`}
                        >
                          {item.availability === 'in_stock'
                            ? 'In Stock'
                            : item.availability === 'limited'
                              ? 'Limited Stock'
                              : 'Out of Stock'}
                        </div>
                        <div className="text-[11px] text-[#73758A] mt-0.5">{item.warranty}</div>
                        <div className="text-[10px] text-[#73758A] mt-0.5 inline-flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-[#6254E8]" aria-hidden="true" />
                          {item.dataSource === 'demo_catalog' ? 'Demo catalog' : item.verificationStatus}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <button
                            type="button"
                            disabled={item.availability === 'out_of_stock'}
                            onClick={() => void addToCart(product.id, item.id, item.variantLabel)}
                            className="px-3 py-1.5 rounded-lg bg-[#6254E8] text-white text-xs font-medium hover:bg-[#5144D4] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                          >
                            Add to Cart
                          </button>
                          <a
                            href={item.productUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6254E8] hover:underline whitespace-nowrap"
                          >
                            Official Store
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Specifications & Price History */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#24243A]">
              Specifications
            </h2>
            <div className="rounded-xl border border-[#E7E7F0] overflow-hidden bg-white">
              <dl className="divide-y divide-[#E7E7F0] text-sm">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-3 gap-3 px-4 py-3">
                    <dt className="text-[#73758A] font-medium">{key}</dt>
                    <dd className="col-span-2 text-[#24243A]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#24243A]">
              Reference Price Trend ({currency})
            </h2>
            <PriceHistoryChart
              history={analysis.priceHistory}
              currency={currency}
              rates={liveRates}
            />
          </div>
        </section>
        {/* Customer Product Reviews & Photo Gallery */}
        <ProductReviewsSection
          productId={product.id}
          productName={product.name}
          onSummaryChange={setCustomerReviewSummary}
        />
      </div>

      {/* Product Angle Zoom Modal */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} zoomed product view`}
          className="fixed inset-0 z-50 bg-[#141522]/85 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#E7E7F0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E7E7F0]">
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#73758A]">
                  {product.brand} · {activeAngleLabel}
                </div>
                <div className="text-sm font-semibold text-[#24243A] truncate">{product.name}</div>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Close product zoom"
                className="w-8 h-8 rounded-full border border-[#E7E7F0] flex items-center justify-center text-[#24243A] hover:bg-[#F2EFFF] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="relative aspect-[4/3] max-h-[72vh] w-full bg-[#F8F9FC]">
              <ProductImage
                src={activeImageSrc}
                alt={`${product.name} — ${activeAngleLabel}`}
                title={product.name}
                category={product.category}
              />
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex(
                        (safeImageIndex - 1 + galleryImages.length) % galleryImages.length,
                      )
                    }
                    aria-label="Previous angle"
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-[#E7E7F0] text-[#24243A] flex items-center justify-center shadow-md hover:bg-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageIndex((safeImageIndex + 1) % galleryImages.length)}
                    aria-label="Next angle"
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-[#E7E7F0] text-[#24243A] flex items-center justify-center shadow-md hover:bg-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            {galleryImages.length > 1 && (
              <div className="flex items-center justify-center gap-2 p-3 border-t border-[#E7E7F0] bg-white">
                {galleryImages.slice(0, 4).map((_url, idx) => (
                  <button
                    key={`zoom-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      idx === safeImageIndex
                        ? 'bg-[#24243A] text-white border-[#24243A]'
                        : 'bg-white text-[#73758A] border-[#E7E7F0] hover:text-[#24243A]'
                    }`}
                  >
                    {ANGLE_LABELS[idx] || `View ${idx + 1}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
