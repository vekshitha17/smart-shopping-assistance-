import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Layers, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type { BrandSummary, CatalogProductSummary } from '../types/ssa';
import { resolveCategoryTheme } from '../utils/categoryThemes';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

const PAGE_LIMIT = 24;

export function BrandDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { formatFromInr, setActiveThemeCategory } = useApp();

  const [brand, setBrand] = useState<BrandSummary | null>(null);
  const [products, setProducts] = useState<CatalogProductSummary[]>([]);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('best_value');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
    setCategory('All');
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);
    ssaApi
      .getBrandDetail(slug, {
        category: category !== 'All' ? category : undefined,
        sort,
        page,
        limit: PAGE_LIMIT,
      })
      .then((res) => {
        if (!active) return;
        setBrand(res.brand);
        setProducts(res.products);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        const themeCategory = category !== 'All' ? category : res.brand.categories[0] || null;
        setActiveThemeCategory(themeCategory);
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
  }, [slug, category, sort, page, setActiveThemeCategory]);

  if (error || (!loading && !brand)) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-[#24243A]">
          {error || 'Brand not found'}
        </h1>
        <Link to="/brands" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6254E8] hover:underline">
          <ArrowLeft className="w-4 h-4" />
          Back to Brands Directory
        </Link>
      </div>
    );
  }

  const activeTheme = resolveCategoryTheme(
    category !== 'All' ? category : brand?.categories[0] || null,
  );

  return (
    <div className="min-h-screen pb-16 theme-surface-transition">
      {/* Brand Hero */}
      <section className="theme-hero-surface border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5">
          <div className="flex items-center gap-2 text-xs text-[#73758A]">
            <Link to="/brands" className="inline-flex items-center gap-1 hover:text-[var(--theme-accent-deep)]">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Brands Directory
            </Link>
            <span>/</span>
            <span className="text-[#24243A] font-medium">{brand?.name || slug}</span>
          </div>

          {brand && (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div
                  className="w-20 h-20 rounded-xl overflow-hidden border bg-white shadow-xs shrink-0"
                  style={{ borderColor: activeTheme.border }}
                >
                  <ProductImage
                    src={brand.sampleImage}
                    alt={brand.name}
                    title={brand.name}
                    category={brand.categories[0]}
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--theme-accent-deep)]">
                    Official Catalog Brand Storefront
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A]">
                    {brand.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[#73758A]">
                    <span className="inline-flex items-center gap-1 font-mono-num text-[#24243A] font-semibold">
                      <Layers className="w-3.5 h-3.5 text-[var(--theme-accent-deep)]" aria-hidden="true" />
                      {brand.productCount} verified products
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-mono-num text-[#24243A] font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      {brand.averageRating.toFixed(1)} avg rating
                    </span>
                    <span>·</span>
                    <span className="font-mono-num">
                      {formatFromInr(brand.minPriceInr)} – {formatFromInr(brand.maxPriceInr)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-[#73758A]">Sort:</label>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort brand products"
                  className="rounded-lg bg-white border border-[var(--theme-border)] px-3 py-2 text-xs font-medium text-[#24243A]"
                >
                  <option value="best_value">Best Overall Value</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating_desc">Highest Rated</option>
                  <option value="discount_desc">Biggest Discount</option>
                </select>
              </div>
            </div>
          )}

          {brand && brand.categories.length > 1 && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  category === 'All'
                    ? 'bg-[#24243A] text-white border-[#24243A]'
                    : 'bg-white text-[#24243A] border-[var(--theme-border)]'
                }`}
              >
                All Categories ({brand.productCount})
              </button>
              {brand.categories.map((cat) => {
                const ct = resolveCategoryTheme(cat);
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setPage(1);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer"
                    style={
                      isSelected
                        ? { backgroundColor: ct.accentDeep, color: '#FFFFFF', borderColor: ct.accentDeep }
                        : { backgroundColor: '#FFFFFF', color: '#24243A', borderColor: ct.border }
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between text-xs text-[#73758A]">
          <span>
            Showing <strong className="font-mono-num text-[#24243A]">{products.length}</strong> of{' '}
            <strong className="font-mono-num text-[#24243A]">{total}</strong> products
          </span>
          <span className="font-mono-num">
            Page {page} of {totalPages}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-80 rounded-xl bg-white border border-[var(--theme-border)] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-white border border-[var(--theme-border)] text-xs font-medium text-[#24243A] disabled:opacity-45 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="px-3 py-2 text-xs font-mono-num text-[#73758A]">
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-white border border-[var(--theme-border)] text-xs font-medium text-[#24243A] disabled:opacity-45 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
