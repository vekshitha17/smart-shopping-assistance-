import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Layers, Search, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ssaApi } from '../services/api';
import type { BrandSummary } from '../types/ssa';
import { resolveCategoryTheme } from '../utils/categoryThemes';
import { ProductImage } from '../components/ProductImage';

const LETTERS = ['ALL', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), '0-9'];

export function BrandsPage() {
  const { categories, formatFromInr, setActiveThemeCategory } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [letter, setLetter] = useState(searchParams.get('letter') || 'ALL');
  const [sort, setSort] = useState<'products_desc' | 'name_asc' | 'rating_desc'>(
    (searchParams.get('sort') as 'products_desc' | 'name_asc' | 'rating_desc') || 'products_desc',
  );

  const [brands, setBrands] = useState<BrandSummary[]>([]);
  const [totalCatalogBrands, setTotalCatalogBrands] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveThemeCategory(category === 'All' ? null : category);
  }, [category, setActiveThemeCategory]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    ssaApi
      .listBrands({
        q: q.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        letter: letter !== 'ALL' ? letter : undefined,
        sort,
      })
      .then((res) => {
        if (!active) return;
        setBrands(res.brands);
        setTotalCatalogBrands(res.totalCatalogBrands);
        setTotalProducts(res.totalProducts);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, category, letter, sort]);

  function handleCategorySelect(nextCat: string) {
    setCategory(nextCat);
    const params = new URLSearchParams(searchParams);
    if (nextCat === 'All') params.delete('category');
    else params.set('category', nextCat);
    setSearchParams(params, { replace: true });
  }

  return (
    <div className="min-h-screen pb-16 theme-surface-transition">
      {/* Header */}
      <section className="theme-hero-surface border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--theme-accent-deep)]">
                Verified Multi-Brand Directory
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A] mt-1">
                Explore {totalCatalogBrands || 190}+ Leading Brands
              </h1>
              <p className="text-sm text-[#73758A] mt-1">
                Browse genuine brand storefronts across {totalProducts.toLocaleString() || '1,500'}+ products and {categories.length || 10} categories.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-[#73758A] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search Apple, Nike, LEGO, CeraVe..."
                  aria-label="Search brands"
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[var(--theme-border)] text-sm text-[#24243A] focus:outline-none focus:border-[var(--theme-accent)]"
                />
              </div>
              <select
                aria-label="Sort brands"
                value={sort}
                onChange={(e) => setSort(e.target.value as 'products_desc' | 'name_asc' | 'rating_desc')}
                className="rounded-lg bg-white border border-[var(--theme-border)] px-3 py-2 text-xs font-medium text-[#24243A]"
              >
                <option value="products_desc">Most Products</option>
                <option value="name_asc">Name (A–Z)</option>
                <option value="rating_desc">Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCategorySelect('All')}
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
              const active = category === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.name)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
                  style={
                    active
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
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* A–Z Filter Bar */}
          <div className="flex flex-wrap items-center gap-1 pt-1">
            {LETTERS.map((ltr) => (
              <button
                key={ltr}
                type="button"
                onClick={() => setLetter(ltr)}
                className={`px-2 py-1 rounded text-[11px] font-mono-num font-semibold transition-colors cursor-pointer ${
                  letter === ltr
                    ? 'bg-[var(--theme-accent-deep)] text-white'
                    : 'bg-white/80 text-[#73758A] hover:bg-white hover:text-[#24243A] border border-[var(--theme-border)]'
                }`}
              >
                {ltr}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Brands Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        <div className="flex items-center justify-between text-xs text-[#73758A]">
          <span>
            Showing <strong className="font-mono-num text-[#24243A]">{brands.length}</strong>{' '}
            {brands.length === 1 ? 'brand' : 'brands'}
            {category !== 'All' ? ` in ${category}` : ''}
            {letter !== 'ALL' ? ` starting with "${letter}"` : ''}
          </span>
          {(q || category !== 'All' || letter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setQ('');
                handleCategorySelect('All');
                setLetter('ALL');
              }}
              className="font-medium text-[var(--theme-accent-deep)] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-44 rounded-xl bg-white border border-[var(--theme-border)] animate-pulse" />
            ))}
          </div>
        ) : brands.length === 0 ? (
          <div className="rounded-2xl border border-[var(--theme-border)] bg-white p-10 text-center space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#24243A]">
              No brands match your current filter
            </h2>
            <p className="text-sm text-[#73758A]">
              Try selecting another letter, switching categories, or clearing the search input.
            </p>
            <button
              type="button"
              onClick={() => {
                setQ('');
                handleCategorySelect('All');
                setLetter('ALL');
              }}
              className="px-4 py-2 rounded-lg text-white text-sm font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--theme-accent-deep)' }}
            >
              Show All Brands
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {brands.map((b) => {
              const primaryCat = b.categories[0] || 'Electronics';
              const bTheme = resolveCategoryTheme(primaryCat);
              return (
                <Link
                  key={b.slug}
                  to={`/brands/${b.slug}`}
                  className="group bg-white rounded-xl border border-[var(--theme-border)] p-4 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-16 h-16 rounded-lg overflow-hidden border shrink-0"
                      style={{ backgroundColor: bTheme.bg, borderColor: bTheme.border }}
                    >
                      <ProductImage
                        src={b.sampleImage}
                        alt={b.name}
                        title={b.name}
                        category={primaryCat}
                        className="transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-sans font-semibold text-base text-[#24243A] truncate group-hover:text-[var(--theme-accent-deep)]">
                        {b.name}
                      </h2>
                      <div className="flex items-center gap-2 mt-1 text-xs text-[#73758A]">
                        <span className="inline-flex items-center gap-1 font-mono-num text-[#24243A]">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                          {b.averageRating.toFixed(1)}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-mono-num">
                          <Layers className="w-3 h-3" aria-hidden="true" />
                          {b.productCount} items
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {b.categories.slice(0, 2).map((cat) => (
                          <span
                            key={cat}
                            className="text-[10px] font-medium px-2 py-0.5 rounded"
                            style={{ backgroundColor: bTheme.secondary, color: bTheme.accentDeep }}
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pt-2.5 border-t border-[#F0F0F7] flex items-center justify-between text-xs">
                    <span className="font-mono-num text-[#73758A]">
                      {formatFromInr(b.minPriceInr)} – {formatFromInr(b.maxPriceInr)}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 font-semibold"
                      style={{ color: bTheme.accentDeep }}
                    >
                      Storefront
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
