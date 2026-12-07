import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Check, Heart, ShoppingBag, Star } from 'lucide-react';
import type { CatalogProductSummary } from '../types/ssa';
import { useApp } from '../context/AppContext';
import { resolveCategoryTheme, slugifyBrand } from '../utils/categoryThemes';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: CatalogProductSummary;
}

export function ProductCard({ product }: ProductCardProps) {
  const { formatFromInr, wishlistIds, compareIds, toggleWishlist, toggleCompare, addToCart } =
    useApp();

  const [justAdded, setJustAdded] = useState(false);
  const [heartAnim, setHeartAnim] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const cardTheme = resolveCategoryTheme(product.category);
  const brandSlug = slugifyBrand(product.brand);

  async function handleAddToCart() {
    const ok = await addToCart(product.id, product.bestListingId);
    if (ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1400);
    }
  }

  async function handleToggleWishlist() {
    setHeartAnim(true);
    window.setTimeout(() => setHeartAnim(false), 380);
    await toggleWishlist(product.id);
  }

  return (
    <article className="group bg-white border border-[var(--theme-border)] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden border-b border-[var(--theme-border)]"
        style={{ backgroundColor: cardTheme.bg }}
      >
        <ProductImage
          src={product.images[0] || ''}
          alt={product.name}
          title={product.name}
          category={product.category}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        {product.maxDiscountPct > 0 && (
          <span
            className="absolute top-2.5 left-2.5 font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-md border shadow-2xs"
            style={{
              backgroundColor: cardTheme.secondary,
              color: cardTheme.accentDeep,
              borderColor: cardTheme.border,
            }}
          >
            -{product.maxDiscountPct}%
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs text-[#73758A]">
          <Link
            to={`/brands/${brandSlug}`}
            className="font-semibold uppercase tracking-wide truncate hover:underline"
            style={{ color: cardTheme.accentDeep }}
          >
            {product.brand}
          </Link>
          <span className="inline-flex items-center gap-1 font-mono-num text-[#24243A] shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            {product.averageRating.toFixed(1)}
            <span className="text-[#73758A]">({product.totalReviews.toLocaleString()})</span>
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="font-sans font-semibold text-[15px] leading-snug text-[#24243A] hover:opacity-80 line-clamp-2 min-h-[2.6rem] transition-opacity"
        >
          {product.name}
        </Link>

        <div className="text-xs text-[#73758A] flex items-center justify-between gap-2">
          <span className="truncate">{product.subcategory || product.category}</span>
          <span
            className="font-medium text-[#24243A] px-2 py-0.5 rounded shrink-0"
            style={{ backgroundColor: cardTheme.secondary }}
          >
            {product.listingCount} {product.listingCount === 1 ? 'store' : 'stores'}
          </span>
        </div>

        <div className="mt-auto pt-3 border-t border-[#F0F0F7] space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <span className="font-mono-num text-lg font-semibold text-[#24243A]">
                {formatFromInr(product.lowestPriceInr)}
              </span>
              {product.highestOriginalInr > product.lowestPriceInr && (
                <span className="ml-1.5 font-mono-num text-xs text-[#73758A] line-through">
                  {formatFromInr(product.highestOriginalInr)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#73758A] truncate max-w-[110px]">
              {product.bestMarketplaceName}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleAddToCart()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-white text-xs font-medium transition-all duration-150 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: justAdded ? '#0F766E' : cardTheme.accentDeep,
              }}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  Add to Cart
                </>
              )}
            </button>
            <button
              type="button"
              aria-label={isCompared ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
              onClick={() => toggleCompare(product.id)}
              className="p-2 rounded-lg border text-xs transition-colors cursor-pointer"
              style={
                isCompared
                  ? {
                      backgroundColor: cardTheme.secondary,
                      borderColor: cardTheme.accent,
                      color: cardTheme.accentDeep,
                    }
                  : {
                      borderColor: '#E7E7F0',
                      color: '#73758A',
                    }
              }
              title="Add to Compare"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              onClick={() => void handleToggleWishlist()}
              className="p-2 rounded-lg border text-xs transition-colors cursor-pointer"
              style={
                isWishlisted
                  ? {
                      backgroundColor: cardTheme.secondary,
                      borderColor: cardTheme.accent,
                      color: cardTheme.accentDeep,
                    }
                  : {
                      borderColor: '#E7E7F0',
                      color: '#73758A',
                    }
              }
              title="Save to Wishlist"
            >
              <Heart
                className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''} ${heartAnim ? 'animate-heart-pop' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
