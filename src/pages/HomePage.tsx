import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  Globe2,
  Info,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ssaApi } from '../services/api';
import type { BrandSummary, CatalogProductSummary, Coupon, HelpFaq } from '../types/ssa';
import { ProductCard } from '../components/ProductCard';
import { formatMoney } from '../utils/ssaLogic';
import { resolveCategoryTheme } from '../utils/categoryThemes';

export function HomePage() {
  const { categories, marketplaces, formatFromInr, setActiveThemeCategory } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<
    Array<{ id: string; name: string; brand: string; category: string; lowestPriceInr: number }>
  >([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [trending, setTrending] = useState<CatalogProductSummary[]>([]);
  const [bestDeals, setBestDeals] = useState<CatalogProductSummary[]>([]);
  const [topBrands, setTopBrands] = useState<BrandSummary[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalBrands, setTotalBrands] = useState(0);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [faqs, setFaqs] = useState<HelpFaq[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveThemeCategory(null);
  }, [setActiveThemeCategory]);

  useEffect(() => {
    let active = true;
    Promise.all([
      ssaApi.listProducts({ trending: true, sort: 'best_value', limit: 8 }),
      ssaApi.listProducts({ sort: 'discount_desc', limit: 4 }),
      ssaApi.listBrands({ sort: 'products_desc' }),
      ssaApi.getCoupons(),
      ssaApi.getFaqs(),
    ])
      .then(([trendRes, dealRes, brandsRes, cpnRes, faqRes]) => {
        if (!active) return;
        setTrending(trendRes.products.slice(0, 8));
        setBestDeals(dealRes.products.slice(0, 4));
        setTotalProducts(dealRes.total);
        setCategoryCounts(dealRes.categoryCounts || {});
        setTotalBrands(brandsRes.totalCatalogBrands);
        setTopBrands(brandsRes.brands.slice(0, 12));
        setCoupons(cpnRes.activeCoupons.slice(0, 3));
        setFaqs(faqRes.faqs.slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(() => {
      ssaApi
        .searchProducts(trimmed, 8)
        .then((res) => setSuggestions(res.suggestions))
        .catch(() => setSuggestions([]));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowSuggestions(false);
    navigate(`/products${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  }

  return (
    <div className="bg-[#F8F9FC] min-h-screen">
      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-[#F2EFFF] via-[#F8F9FC] to-[#F8F9FC] border-b border-[#E7E7F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6254E8]">
                India-First &amp; Global Smart Shopping Platform
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#24243A] leading-[1.12]">
                Compare every brand and store before you buy.
              </h1>
              <p className="text-base text-[#73758A] max-w-2xl leading-relaxed">
                Explore {totalProducts ? totalProducts.toLocaleString() : '1,500'}+ products across{' '}
                {totalBrands || 190}+ genuine brands — from Apple, Samsung, Sony, and Nike to LEGO, CeraVe, Philips, and LG — with dynamic category storefronts, transparent comparison, coupons, and secure checkout.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="relative max-w-2xl">
                <div className="flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-xl border border-[#E7E7F0] shadow-xs">
                  <div className="relative flex-1 flex items-center">
                    <Search className="w-5 h-5 text-[#73758A] ml-3 shrink-0" aria-hidden="true" />
                    <input
                      type="search"
                      value={query}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => window.setTimeout(() => setShowSuggestions(false), 180)}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setShowSuggestions(true);
                      }}
                      placeholder="Search iPhone 16, LEGO, Nike, CeraVe, Air Fryer, Atomic Habits..."
                      aria-label="Search products across marketplaces"
                      className="w-full px-3 py-2.5 text-sm text-[#24243A] placeholder:text-[#73758A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] transition-colors shrink-0 cursor-pointer"
                  >
                    Search &amp; Compare
                  </button>
                </div>

                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E7E7F0] rounded-xl shadow-lg overflow-hidden z-30">
                    {suggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onMouseDown={() => navigate(`/products/${item.id}`)}
                        className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#F2EFFF]/60 border-b last:border-b-0 border-[#E7E7F0] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#24243A] truncate">{item.name}</div>
                          <div className="text-xs text-[#73758A]">
                            {item.brand} · {item.category}
                          </div>
                        </div>
                        <span className="font-mono-num text-sm font-semibold text-[#6254E8] shrink-0">
                          {formatFromInr(item.lowestPriceInr)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </form>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#24243A] bg-white border border-[#E7E7F0] px-3.5 py-2 rounded-lg hover:border-[#6254E8] transition-colors whitespace-nowrap"
                >
                  Browse Full Catalog
                  <ArrowRight className="w-4 h-4 text-[#6254E8]" aria-hidden="true" />
                </Link>
                <Link
                  to="/brands"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#24243A] bg-white border border-[#E7E7F0] px-3.5 py-2 rounded-lg hover:border-[#6254E8] transition-colors whitespace-nowrap"
                >
                  <Store className="w-4 h-4 text-[#6254E8]" aria-hidden="true" />
                  Brands Directory
                </Link>
                <Link
                  to="/ai-assistant"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#6254E8] bg-[#EEF4FF] px-3.5 py-2 rounded-lg hover:bg-[#E1ECFF] transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  AI Advisor
                </Link>
                <Link
                  to="/coupons"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#24243A] bg-[#F2EFFF] px-3.5 py-2 rounded-lg hover:bg-[#E6E0FF] transition-colors whitespace-nowrap"
                >
                  <BadgePercent className="w-4 h-4 text-[#6254E8]" aria-hidden="true" />
                  Coupons
                </Link>
              </div>
            </div>

            {/* Platform Coverage Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#E7E7F0] pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#73758A]">
                    Multi-Store Coverage
                  </span>
                  <span className="font-mono-num text-xs font-semibold text-[#6254E8] bg-[#F2EFFF] px-2.5 py-0.5 rounded-md">
                    {marketplaces.length || 16} Marketplaces
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F2EFFF] p-4 border border-[#E7E7F0]">
                    <div className="font-mono-num text-2xl font-semibold text-[#24243A]">
                      {totalProducts ? totalProducts.toLocaleString() : '1,700+'}
                    </div>
                    <div className="text-xs text-[#73758A] mt-1">Catalog Products</div>
                  </div>
                  <div className="rounded-xl bg-[#EEF4FF] p-4 border border-[#E7E7F0]">
                    <div className="font-mono-num text-2xl font-semibold text-[#24243A]">
                      {totalBrands || '265+'}
                    </div>
                    <div className="text-xs text-[#73758A] mt-1">Genuine Brands</div>
                  </div>
                  <div className="rounded-xl bg-[#F8F9FC] p-4 border border-[#E7E7F0]">
                    <div className="font-mono-num text-2xl font-semibold text-[#24243A]">
                      {categories.length || 10}
                    </div>
                    <div className="text-xs text-[#73758A] mt-1">Themed Categories</div>
                  </div>
                  <div className="rounded-xl bg-[#F8F9FC] p-4 border border-[#E7E7F0]">
                    <div className="font-mono-num text-base sm:text-lg font-semibold text-[#6254E8] whitespace-nowrap">
                      UPI · Card · COD
                    </div>
                    <div className="text-xs text-[#73758A] mt-1">Guided 5-Stage Checkout</div>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-[#EEF4FF] border border-[#E7E7F0] p-3 text-xs text-[#24243A]">
                  <Info className="w-4 h-4 text-[#6254E8] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Catalog listings are clearly marked as <strong>Demonstration Catalog</strong> entries. Live marketplace feeds appear only when connected by an administrator.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All 10 Dynamic Theme Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A]">
              Shop by Category
            </h2>
            <p className="text-sm text-[#73758A] mt-1">
              Each category adapts the shopping workspace with its own calm, tailored visual palette.
            </p>
          </div>
          <Link to="/products" className="text-sm font-medium text-[#6254E8] hover:underline whitespace-nowrap">
            View all products →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {categories.map((cat) => {
            const catTheme = resolveCategoryTheme(cat.name);
            const count = categoryCounts[cat.name];
            return (
              <Link
                key={cat.id}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="group rounded-xl border p-4 hover:-translate-y-0.5 hover:shadow-sm transition-all flex flex-col justify-between gap-2.5"
                style={{
                  backgroundColor: catTheme.bg,
                  borderColor: catTheme.border,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="w-9 h-1.5 rounded-sm"
                    style={{ backgroundColor: catTheme.accent }}
                    aria-hidden="true"
                  />
                  {count ? (
                    <span
                      className="font-mono-num text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white/85"
                      style={{ color: catTheme.accentDeep }}
                    >
                      {count}
                    </span>
                  ) : null}
                </div>
                <div className="font-semibold text-sm text-[#24243A] group-hover:underline">
                  {cat.name}
                </div>
                <div className="text-xs text-[#73758A] line-clamp-2">
                  {cat.subcategories.slice(0, 3).join(' · ')}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Brand Storefronts */}
      {topBrands.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A]">
                Popular Brand Storefronts
              </h2>
              <p className="text-sm text-[#73758A] mt-1">
                Explore dedicated storefronts across {totalBrands}+ global and Indian brands.
              </p>
            </div>
            <Link to="/brands" className="text-sm font-medium text-[#6254E8] hover:underline whitespace-nowrap">
              Explore all {totalBrands} brands →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {topBrands.map((b) => {
              const bTheme = resolveCategoryTheme(b.categories[0]);
              return (
                <Link
                  key={b.slug}
                  to={`/brands/${b.slug}`}
                  className="bg-white rounded-xl border border-[#E7E7F0] hover:border-[#6254E8] px-3.5 py-3 flex flex-col justify-between gap-1.5 hover:-translate-y-0.5 hover:shadow-xs transition-all"
                >
                  <div className="font-semibold text-sm text-[#24243A] truncate">{b.name}</div>
                  <div className="flex items-center justify-between text-[11px] text-[#73758A]">
                    <span className="truncate">{b.categories[0]}</span>
                    <span
                      className="font-mono-num font-semibold shrink-0 ml-1"
                      style={{ color: bTheme.accentDeep }}
                    >
                      {b.productCount}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Trending Multi-Brand Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A]">
              Trending Across Top Brands
            </h2>
            <p className="text-sm text-[#73758A] mt-1">
              Popular multi-store listings across Electronics, Fashion, Beauty, Toys &amp; Home.
            </p>
          </div>
          <Link to="/compare" className="text-sm font-medium text-[#6254E8] hover:underline whitespace-nowrap">
            Compare side by side →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-xl bg-white border border-[#E7E7F0] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Best Discounts Section */}
      <section className="bg-white border-y border-[#E7E7F0] py-12 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A]">
                Top Savings Highlights
              </h2>
              <p className="text-sm text-[#73758A] mt-1">
                Biggest percentage savings off MRP in our demonstration catalog.
              </p>
            </div>
            <Link to="/products?sort=discount_desc" className="text-sm font-medium text-[#6254E8] hover:underline whitespace-nowrap">
              Browse all deals →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bestDeals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Active Coupons */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A]">
              Active Coupons &amp; Bank Offers
            </h2>
            <p className="text-sm text-[#73758A] mt-1">
              Clear minimum order requirements, maximum discount caps, and validity dates.
            </p>
          </div>
          <Link to="/coupons" className="text-sm font-medium text-[#6254E8] hover:underline whitespace-nowrap">
            View all coupons →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {coupons.map((cpn) => (
            <div
              key={cpn.id}
              className="rounded-xl border border-[#E7E7F0] bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#24243A]">{cpn.marketplaceName}</span>
                  <span className="px-2 py-0.5 rounded bg-[#EEF4FF] text-[#6254E8] font-medium">
                    {cpn.verificationStatus === 'verified' ? 'Verified Rule' : 'Community'}
                  </span>
                </div>
                <h3 className="font-sans font-semibold text-base text-[#24243A]">{cpn.title}</h3>
                <p className="text-xs text-[#73758A] leading-relaxed">{cpn.description}</p>
              </div>
              <div className="pt-3 border-t border-[#E7E7F0] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-num text-sm font-semibold text-[#6254E8] bg-[#F2EFFF] px-2.5 py-1 rounded border border-dashed border-[#6254E8]/40">
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  {cpn.code}
                </span>
                <span className="text-xs text-[#73758A]">
                  Min {formatMoney(cpn.minimumOrder, cpn.currency)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works & Trust */}
      <section className="bg-[#EEF4FF]/65 border-y border-[#E7E7F0] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#24243A]">
              How Smart Shopping Works
            </h2>
            <div className="space-y-3">
              {[
                {
                  step: '01',
                  title: 'Compare Multi-Brand & Multi-Store Offers',
                  text: 'Check price, shipping, taxes, delivery timelines, seller reliability, and COD eligibility side by side.',
                },
                {
                  step: '02',
                  title: 'Sign In & Save Your Cart and Addresses',
                  text: 'Your cart, wishlist, and Home/Work delivery addresses persist securely in your backend account across reloads.',
                },
                {
                  step: '03',
                  title: 'Complete 5-Stage Checkout & Track Orders',
                  text: 'Choose UPI, Debit/Credit Card, or eligible Cash on Delivery, receive clear confirmation, and track delivery stages.',
                },
              ].map((item) => (
                <div key={item.step} className="bg-white rounded-xl border border-[#E7E7F0] p-4 flex gap-3.5">
                  <span className="font-mono-num text-sm font-semibold text-[#6254E8] bg-[#F2EFFF] w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-sans font-semibold text-sm text-[#24243A]">{item.title}</h3>
                    <p className="text-xs text-[#73758A] mt-1 leading-relaxed">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#24243A]">
              Built for Honest, Secure Shopping
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Zero Stored Card Secrets',
                  text: 'Never asks for or stores raw card numbers, CVV, or UPI PINs. Gateway payments require server-side verification.',
                },
                {
                  icon: Globe2,
                  title: 'India-First + 9 Currencies',
                  text: 'INR ₹ default with USD, EUR, GBP, AED, CAD, AUD, SGD, and JPY conversion plus import duty notices.',
                },
                {
                  icon: Sparkles,
                  title: 'Grounded AI Advisor',
                  text: 'Recommendations and comparisons anchored directly to catalog products and specifications.',
                },
                {
                  icon: PackageCheck,
                  title: 'Orders & Package Tracking',
                  text: 'Manage active orders, request cancellations or returns, and link official courier tracking numbers.',
                },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="bg-white rounded-xl border border-[#E7E7F0] p-4 space-y-2">
                  <Icon className="w-5 h-5 text-[#6254E8]" aria-hidden="true" />
                  <h3 className="font-sans font-semibold text-sm text-[#24243A]">{title}</h3>
                  <p className="text-xs text-[#73758A] leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-display text-2xl font-semibold text-[#24243A]">
            Frequently Asked Questions
          </h2>
          <Link to="/help" className="text-sm font-medium text-[#6254E8] hover:underline">
            Open Help Center →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((faq) => (
            <div key={faq.id} className="bg-white rounded-xl border border-[#E7E7F0] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6254E8]">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {faq.section}
              </div>
              <h3 className="font-sans font-semibold text-sm text-[#24243A]">{faq.question}</h3>
              <p className="text-xs text-[#73758A] leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
