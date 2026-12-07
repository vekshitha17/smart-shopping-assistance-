import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Info,
  RotateCcw,
  Search,
  Store,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ssaApi } from '../services/api';
import type { CatalogProductSummary } from '../types/ssa';
import { ProductCard } from '../components/ProductCard';
import { resolveCategoryTheme } from '../utils/categoryThemes';

const PAGE_LIMIT = 24;

export function ProductsPage() {
  const { categories, marketplaces, activeCategoryTheme, setActiveThemeCategory } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [subcategory, setSubcategory] = useState(searchParams.get('subcategory') || '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const raw = searchParams.get('brands') || searchParams.get('brand') || '';
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  });
  const [brandSearch, setBrandSearch] = useState('');
  const [marketplace, setMarketplace] = useState(searchParams.get('marketplace') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [minDiscount, setMinDiscount] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState(searchParams.get('sort') || 'best_value');
  const [page, setPage] = useState(() => {
    const p = Number(searchParams.get('page'));
    return Number.isFinite(p) && p >= 1 ? Math.floor(p) : 1;
  });

  const [products, setProducts] = useState<CatalogProductSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [brands, setBrands] = useState<string[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const paramQ = searchParams.get('q');
    const paramCat = searchParams.get('category');
    const paramSort = searchParams.get('sort');
    const paramPage = searchParams.get('page');
    if (paramQ !== null && paramQ !== q) setQ(paramQ);
    if (paramCat !== null && paramCat !== category) {
      setCategory(paramCat);
      setSubcategory('');
      setSelectedBrands([]);
      setPage(1);
    }
    if (paramSort !== null && paramSort !== sort) setSort(paramSort);
    if (paramPage !== null) {
      const pNum = Number(paramPage);
      if (Number.isFinite(pNum) && pNum >= 1 && pNum !== page) setPage(pNum);
    }
  }, [searchParams]);

  // Apply dynamic category theme based on selected category (or dominant category from search results)
  useEffect(() => {
    if (category && category !== 'All') {
      setActiveThemeCategory(category);
    } else if (q.trim() && products.length > 0) {
      const freq = new Map<string, number>();
      for (const p of products) {
        freq.set(p.category, (freq.get(p.category) ?? 0) + 1);
      }
      let dominant = '';
      let maxCount = 0;
      for (const [cat, count] of freq.entries()) {
        if (count > maxCount) {
          maxCount = count;
          dominant = cat;
        }
      }
      if (dominant && maxCount >= Math.ceil(products.length * 0.5)) {
        setActiveThemeCategory(dominant);
      } else {
        setActiveThemeCategory(null);
      }
    } else {
      setActiveThemeCategory(null);
    }
  }, [category, q, products, setActiveThemeCategory]);

  const activeCategoryDef = useMemo(
    () => categories.find((c) => c.name === category),
    [categories, category],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    ssaApi
      .listProducts({
        q: q.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        subcategory: subcategory || undefined,
        brands: selectedBrands.length > 0 ? selectedBrands.join(',') : undefined,
        marketplace: marketplace || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        minRating: minRating ? Number(minRating) : undefined,
        minDiscount: minDiscount ? Number(minDiscount) : undefined,
        inStock: inStockOnly || undefined,
        sort,
        page,
        limit: PAGE_LIMIT,
      })
      .then((res) => {
        if (!active) return;
        setProducts(res.products);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setBrands(res.brands);
        if (res.categoryCounts) setCategoryCounts(res.categoryCounts);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    q,
    category,
    subcategory,
    selectedBrands,
    marketplace,
    minPrice,
    maxPrice,
    minRating,
    minDiscount,
    inStockOnly,
    sort,
    page,
  ]);

  const filteredBrandOptions = useMemo(() => {
    const queryLower = brandSearch.trim().toLowerCase();
    const list = queryLower
      ? brands.filter((b) => b.toLowerCase().includes(queryLower))
      : brands;
    return list;
  }, [brands, brandSearch]);

  function handleSelectCategory(nextCat: string) {
    setCategory(nextCat);
    setSubcategory('');
    setSelectedBrands([]);
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (nextCat === 'All') params.delete('category');
    else params.set('category', nextCat);
    params.delete('page');
    setSearchParams(params, { replace: true });
  }

  function toggleBrandSelection(b: string) {
    setSelectedBrands((prev) =>
      prev.includes(b) ? prev.filter((item) => item !== b) : [...prev, b],
    );
    setPage(1);
  }

  function goToPage(nextPage: number) {
    const safe = Math.max(1, Math.min(totalPages, nextPage));
    setPage(safe);
    const params = new URLSearchParams(searchParams);
    if (safe === 1) params.delete('page');
    else params.set('page', String(safe));
    setSearchParams(params, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetFilters() {
    setQ('');
    setCategory('All');
    setSubcategory('');
    setSelectedBrands([]);
    setBrandSearch('');
    setMarketplace('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setMinDiscount('');
    setInStockOnly(false);
    setSort('best_value');
    setPage(1);
    setSearchParams({});
  }

  const startRange = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
  const endRange = Math.min(total, page * PAGE_LIMIT);

  const visiblePageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, start + 4);
    for (let i = Math.max(1, end - 4); i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }, [page, totalPages]);

  return (
    <div className="min-h-screen theme-surface-transition">
      {/* Dynamic Category Theme Header */}
      <div className="theme-hero-surface border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--theme-accent-deep)]">
                {category === 'All'
                  ? 'Full Multi-Category Catalog'
                  : `${activeCategoryTheme.label} · ${activeCategoryTheme.tagline}`}
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#24243A] mt-0.5">
                {category === 'All' ? 'All Products & Multi-Brand Catalog' : category}
              </h1>
              <p className="text-sm text-[#73758A] mt-1">
                Compare across {categories.length || 10} categories, {brands.length || 265} brands
                {category !== 'All' ? ` in ${category}` : ''}, and {marketplaces.length || 16} shopping marketplaces.
              </p>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="w-4 h-4 text-[#73758A] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search products, brands, models..."
                  aria-label="Filter catalog by keyword"
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[var(--theme-border)] text-sm text-[#24243A] focus:outline-none focus:border-[var(--theme-accent)]"
                />
              </div>
              <Link
                to="/brands"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[var(--theme-border)] text-xs font-medium text-[#24243A] hover:border-[var(--theme-accent)] whitespace-nowrap"
              >
                <Store className="w-3.5 h-3.5 text-[var(--theme-accent-deep)]" aria-hidden="true" />
                Brands
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSelectCategory('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                category === 'All'
                  ? 'bg-[#24243A] text-white border-[#24243A]'
                  : 'bg-white text-[#24243A] border-[var(--theme-border)] hover:border-[var(--theme-accent)]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => {
              const catTheme = resolveCategoryTheme(cat.name);
              const isSelected = category === cat.name;
              const count = categoryCounts[cat.name];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.name)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  style={
                    isSelected
                      ? {
                          backgroundColor: catTheme.accentDeep,
                          color: '#FFFFFF',
                          borderColor: catTheme.accentDeep,
                        }
                      : {
                          backgroundColor: '#FFFFFF',
                          color: '#24243A',
                          borderColor: catTheme.border,
                        }
                  }
                >
                  <span>{cat.name}</span>
                  {count ? (
                    <span className={`font-mono-num text-[10px] ${isSelected ? 'opacity-85' : 'text-[#73758A]'}`}>
                      {count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {activeCategoryDef && activeCategoryDef.subcategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-medium text-[#73758A] mr-1">Subcategory:</span>
              <button
                type="button"
                onClick={() => {
                  setSubcategory('');
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-md text-xs cursor-pointer ${
                  subcategory === ''
                    ? 'bg-white text-[var(--theme-accent-deep)] font-semibold border border-[var(--theme-accent)]'
                    : 'text-[#73758A] hover:bg-white/80'
                }`}
              >
                All
              </button>
              {activeCategoryDef.subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setSubcategory(sub);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs cursor-pointer ${
                    subcategory === sub
                      ? 'bg-white text-[var(--theme-accent-deep)] font-semibold border border-[var(--theme-accent)]'
                      : 'text-[#73758A] hover:bg-white/80'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-[var(--theme-border)] bg-white p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-sm font-semibold text-[#24243A] flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-[var(--theme-accent-deep)]" aria-hidden="true" />
                Filters
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--theme-accent-deep)] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Reset
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#24243A]">Sort By</label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3 py-2 text-xs text-[#24243A]"
              >
                <option value="best_value">Best Overall Value</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Highest Customer Rating</option>
                <option value="reviews_desc">Most Reviewed</option>
                <option value="discount_desc">Biggest Discount</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>

            {/* Multi-Brand Filter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#24243A]">
                  Brands ({brands.length})
                </label>
                {selectedBrands.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBrands([]);
                      setPage(1);
                    }}
                    className="text-[11px] font-medium text-[var(--theme-accent-deep)] hover:underline cursor-pointer"
                  >
                    Clear ({selectedBrands.length})
                  </button>
                )}
              </div>
              <input
                type="text"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                placeholder="Filter brand list..."
                aria-label="Search brands in sidebar"
                className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-2.5 py-1.5 text-xs text-[#24243A] focus:outline-none focus:border-[var(--theme-accent)]"
              />
              <div className="max-h-44 overflow-y-auto space-y-1 pr-1 border border-[var(--theme-border)] rounded-lg p-2 bg-[#FAFAFD]">
                {filteredBrandOptions.slice(0, 60).map((b) => {
                  const checked = selectedBrands.includes(b);
                  return (
                    <label
                      key={b}
                      className="flex items-center gap-2 text-xs text-[#24243A] py-0.5 cursor-pointer hover:text-[var(--theme-accent-deep)]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBrandSelection(b)}
                        className="rounded border-[#D4D2E6]"
                        style={{ accentColor: activeCategoryTheme.accentDeep }}
                      />
                      <span className="truncate">{b}</span>
                    </label>
                  );
                })}
                {filteredBrandOptions.length === 0 && (
                  <div className="text-[11px] text-[#73758A] py-2 text-center">No matching brands</div>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#24243A]">Marketplace</label>
              <select
                value={marketplace}
                onChange={(e) => {
                  setMarketplace(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3 py-2 text-xs text-[#24243A]"
              >
                <option value="">All Marketplaces</option>
                {marketplaces.map((mp) => (
                  <option key={mp.id} value={mp.id}>
                    {mp.name} ({mp.country})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#24243A]">Min INR (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  placeholder="0"
                  className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-2.5 py-1.5 text-xs font-mono-num"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#24243A]">Max INR (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  placeholder="250000"
                  className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-2.5 py-1.5 text-xs font-mono-num"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#24243A]">Min Rating</label>
                <select
                  value={minRating}
                  onChange={(e) => {
                    setMinRating(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-2 py-2 text-xs text-[#24243A]"
                >
                  <option value="">Any</option>
                  <option value="4.5">4.5★+</option>
                  <option value="4.0">4.0★+</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#24243A]">Discount</label>
                <select
                  value={minDiscount}
                  onChange={(e) => {
                    setMinDiscount(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-bg)] px-2 py-2 text-xs text-[#24243A]"
                >
                  <option value="">Any</option>
                  <option value="10">10%+</option>
                  <option value="20">20%+</option>
                  <option value="30">30%+</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#24243A] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-[var(--theme-border)]"
                style={{ accentColor: activeCategoryTheme.accentDeep }}
              />
              Show in-stock offers only
            </label>
          </div>
        </aside>

        <section className="lg:col-span-9 space-y-5">
          {/* Honest Demonstration Catalog Disclosure */}
          <div
            className="rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#24243A] theme-surface-transition"
            style={{
              backgroundColor: activeCategoryTheme.secondary,
              borderColor: activeCategoryTheme.border,
            }}
          >
            <div className="flex items-center gap-2">
              <Info
                className="w-4 h-4 shrink-0"
                style={{ color: activeCategoryTheme.accentDeep }}
                aria-hidden="true"
              />
              <span>
                <strong>Demonstration Catalog:</strong> Sample multi-brand listings &amp; reference prices are provided for comparison preview and are not live scraped marketplace prices.
              </span>
            </div>
            <span
              className="font-mono-num font-semibold whitespace-nowrap"
              style={{ color: activeCategoryTheme.accentDeep }}
            >
              Showing {startRange}–{endRange} of {total.toLocaleString()} products
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 rounded-xl bg-white border border-[var(--theme-border)] animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-[var(--theme-border)] bg-white p-10 text-center space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#24243A]">
                No matching products found
              </h3>
              <p className="text-sm text-[#73758A]">
                Try broadening your price range, clearing selected brands, or searching another keyword.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-lg text-white text-sm font-medium cursor-pointer"
                style={{ backgroundColor: activeCategoryTheme.accentDeep }}
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Catalog pagination"
                  className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--theme-border)]"
                >
                  <span className="text-xs font-mono-num text-[#73758A]">
                    Page {page} of {totalPages} ({total.toLocaleString()} results)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => goToPage(page - 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[var(--theme-border)] text-xs font-medium text-[#24243A] disabled:opacity-45 hover:border-[var(--theme-accent)] cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      Prev
                    </button>
                    {visiblePageNumbers.map((pNum) => (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => goToPage(pNum)}
                        className="min-w-8 px-2.5 py-1.5 rounded-lg border text-xs font-mono-num font-semibold cursor-pointer"
                        style={
                          pNum === page
                            ? {
                                backgroundColor: activeCategoryTheme.accentDeep,
                                color: '#FFFFFF',
                                borderColor: activeCategoryTheme.accentDeep,
                              }
                            : {
                                backgroundColor: '#FFFFFF',
                                color: '#24243A',
                                borderColor: activeCategoryTheme.border,
                              }
                        }
                      >
                        {pNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => goToPage(page + 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[var(--theme-border)] text-xs font-medium text-[#24243A] disabled:opacity-45 hover:border-[var(--theme-accent)] cursor-pointer"
                    >
                      Next
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
