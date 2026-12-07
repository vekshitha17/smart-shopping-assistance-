import type {
  CountryOption,
  Coupon,
  CurrencyCode,
  CurrencyRates,
  EnrichedListing,
  ListingRecommendation,
  Marketplace,
  PriceHistoryPoint,
  Product,
  ProductComparisonAnalysis,
  ProductListing,
} from '../types/ssa';

export const COUNTRIES: CountryOption[] = [
  { code: 'IN', name: 'India', defaultCurrency: 'INR' },
  { code: 'US', name: 'United States', defaultCurrency: 'USD' },
  { code: 'GB', name: 'United Kingdom', defaultCurrency: 'GBP' },
  { code: 'AE', name: 'United Arab Emirates', defaultCurrency: 'AED' },
  { code: 'DE', name: 'European Union', defaultCurrency: 'EUR' },
  { code: 'CA', name: 'Canada', defaultCurrency: 'CAD' },
  { code: 'AU', name: 'Australia', defaultCurrency: 'AUD' },
  { code: 'SG', name: 'Singapore', defaultCurrency: 'SGD' },
  { code: 'JP', name: 'Japan', defaultCurrency: 'JPY' },
];

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'AED ',
  CAD: 'CA$',
  AUD: 'A$',
  SGD: 'S$',
  JPY: '¥',
};

// Base: 1 INR -> target currency (reference fallback when offline)
export const REFERENCE_RATES_FROM_INR: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.0119,
  EUR: 0.0109,
  GBP: 0.0093,
  AED: 0.0437,
  CAD: 0.0165,
  AUD: 0.0182,
  SGD: 0.0159,
  JPY: 1.82,
};

export function convertAmount(
  amount: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode,
  ratesFromInr: Record<CurrencyCode, number>,
): number {
  if (!Number.isFinite(amount)) return 0;
  if (fromCurrency === toCurrency) return Math.round(amount * 100) / 100;
  const fromRate = ratesFromInr[fromCurrency] || 1;
  const toRate = ratesFromInr[toCurrency] || 1;
  const inInr = amount / fromRate;
  const converted = inInr * toRate;
  return toCurrency === 'JPY' || toCurrency === 'INR'
    ? Math.round(converted)
    : Math.round(converted * 100) / 100;
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  const maxFrac = currency === 'INR' || currency === 'JPY' ? 0 : 2;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: maxFrac,
      minimumFractionDigits: maxFrac === 0 ? 0 : (amount % 1 === 0 ? 0 : 2),
    }).format(amount);
  } catch {
    return `${CURRENCY_SYMBOLS[currency] ?? ''}${amount.toFixed(maxFrac)}`;
  }
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  if (!Number.isFinite(originalPrice) || originalPrice <= price || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function computeVariantWarning(
  primaryVariant: string | undefined,
  listingVariant: string,
): string | null {
  if (!primaryVariant) return null;
  const a = primaryVariant.trim().toLowerCase();
  const b = listingVariant.trim().toLowerCase();
  if (!a || !b || a === b) return null;
  return `Variant differs from primary selection (${primaryVariant} vs ${listingVariant}). Verify exact size/color/storage before comparing.`;
}

export function analyzeProductListings(params: {
  product: Product;
  listings: ProductListing[];
  marketplaces: Marketplace[];
  targetCurrency: CurrencyCode;
  selectedCountry: string;
  rates: CurrencyRates;
  priceHistory: PriceHistoryPoint[];
}): ProductComparisonAnalysis {
  const {
    product,
    listings,
    marketplaces,
    targetCurrency,
    selectedCountry,
    rates,
    priceHistory,
  } = params;

  const mpMap = new Map(marketplaces.map((m) => [m.id, m]));
  const primaryVariant = product.variants[0]?.label;

  const enriched: EnrichedListing[] = listings.map((listing) => {
    const mp = mpMap.get(listing.marketplaceId);
    const mpCountry = mp?.country ?? listing.marketplaceCountry ?? 'IN';
    const isInternational = mpCountry !== selectedCountry;
    const convertedPrice = convertAmount(listing.price, listing.currency, targetCurrency, rates.rates);
    const convertedOriginalPrice = convertAmount(
      listing.originalPrice,
      listing.currency,
      targetCurrency,
      rates.rates,
    );
    const convertedShipping = convertAmount(
      listing.shippingCost,
      listing.currency,
      targetCurrency,
      rates.rates,
    );
    const convertedTax = listing.taxAmount !== null
      ? convertAmount(listing.taxAmount, listing.currency, targetCurrency, rates.rates)
      : 0;
    const convertedTotal = Math.round((convertedPrice + convertedShipping + convertedTax) * 100) / 100;
    const discountPct = getDiscountPercent(listing.price, listing.originalPrice);
    const landedCostEstimate = isInternational || listing.taxAmount === null;
    const landedCostNote = isInternational
      ? 'International estimate — customs duties, import GST/VAT, and FX card fees may apply at checkout.'
      : listing.taxAmount === null
        ? 'Taxes verified at marketplace checkout.'
        : 'Inclusive of local GST/tax and verified shipping.';

    const variantWarning = computeVariantWarning(primaryVariant, listing.variantLabel);

    // Multi-factor value score (0-100): considers price competitiveness, rating, seller reliability, delivery speed, warranty, stock
    const stockMultiplier = listing.availability === 'out_of_stock' ? 0.25 : listing.availability === 'limited' ? 0.9 : 1;
    const ratingPart = (listing.rating / 5) * 30;
    const reviewPart = Math.min(10, Math.log10(Math.max(10, listing.reviewCount)) * 3);
    const sellerPart = (listing.sellerReliabilityScore / 5) * 20;
    const deliveryPart = Math.max(2, 15 - listing.deliveryEstimateDays * 1.5);
    const returnPart = Math.min(10, listing.returnPolicyDays / 1.5);
    const crossBorderPenalty = isInternational ? -10 : 0;
    const baseQuality = ratingPart + reviewPart + sellerPart + deliveryPart + returnPart + crossBorderPenalty;

    return {
      ...listing,
      marketplaceName: mp?.name ?? listing.marketplaceName ?? listing.marketplaceId,
      marketplaceCountry: mpCountry,
      convertedPrice,
      convertedOriginalPrice,
      convertedShipping,
      convertedTax,
      convertedTotal,
      targetCurrency,
      discountPct,
      isInternational,
      landedCostEstimate,
      landedCostNote,
      variantWarning,
      valueScore: Math.round(Math.max(0, baseQuality * stockMultiplier) * 10) / 10,
    };
  });

  // Factor relative price competitiveness into valueScore among comparable in-stock domestic or verified offers
  const activeListings = enriched.filter((l) => l.availability !== 'out_of_stock');
  const minTotal = activeListings.length > 0
    ? Math.min(...activeListings.map((l) => l.convertedTotal))
    : 0;
  for (const item of enriched) {
    if (minTotal > 0 && item.convertedTotal > 0 && item.availability !== 'out_of_stock') {
      const priceEfficiency = Math.min(25, (minTotal / item.convertedTotal) * 25);
      item.valueScore = Math.round((item.valueScore + priceEfficiency) * 10) / 10;
    }
  }

  // Sort by availability first, then verified total price
  enriched.sort((a, b) => {
    if (a.availability === 'out_of_stock' && b.availability !== 'out_of_stock') return 1;
    if (b.availability === 'out_of_stock' && a.availability !== 'out_of_stock') return -1;
    return a.convertedTotal - b.convertedTotal;
  });

  // Lowest verified total price (never claim an unverified international landed-cost estimate is cheaper!)
  const verifiedLanded = activeListings.filter(
    (l) => !l.landedCostEstimate && l.verificationStatus !== 'unverified' && !l.variantWarning,
  );
  const lowestPool = verifiedLanded.length > 0 ? verifiedLanded : activeListings;
  const lowestListing = lowestPool.length > 0
    ? lowestPool.reduce((best, cur) => (cur.convertedTotal < best.convertedTotal ? cur : best))
    : null;

  const lowestVerifiedTotal: ListingRecommendation | null = lowestListing
    ? {
        listingId: lowestListing.id,
        marketplaceName: lowestListing.marketplaceName ?? '',
        reason: lowestListing.landedCostEstimate
          ? `Lowest listed estimate (${formatMoney(lowestListing.convertedTotal, targetCurrency)}); confirm final import taxes at checkout.`
          : `Lowest verified landed total at ${formatMoney(lowestListing.convertedTotal, targetCurrency)} including shipping and local taxes.`,
      }
    : null;

  const bestValueListing = activeListings.length > 0
    ? activeListings.reduce((best, cur) => (cur.valueScore > best.valueScore ? cur : best))
    : null;
  const bestOverallValue: ListingRecommendation | null = bestValueListing
    ? {
        listingId: bestValueListing.id,
        marketplaceName: bestValueListing.marketplaceName ?? '',
        reason: `Balances total cost (${formatMoney(bestValueListing.convertedTotal, targetCurrency)}), ${bestValueListing.rating.toFixed(1)}★ rating (${bestValueListing.reviewCount.toLocaleString()} reviews), ${bestValueListing.sellerReliabilityScore.toFixed(1)}/5 seller reliability, and ${bestValueListing.returnPolicyDays}-day returns.`,
      }
    : null;

  const bestRatedListing = activeListings.length > 0
    ? activeListings.reduce((best, cur) =>
        cur.rating > best.rating || (cur.rating === best.rating && cur.reviewCount > best.reviewCount)
          ? cur
          : best,
      )
    : null;
  const bestRated: ListingRecommendation | null = bestRatedListing
    ? {
        listingId: bestRatedListing.id,
        marketplaceName: bestRatedListing.marketplaceName ?? '',
        reason: `Highest customer satisfaction at ${bestRatedListing.rating.toFixed(1)}/5 across ${bestRatedListing.reviewCount.toLocaleString()} verified reviews.`,
      }
    : null;

  const bestDeliveryListing = activeListings.length > 0
    ? activeListings.reduce((best, cur) =>
        cur.deliveryEstimateDays < best.deliveryEstimateDays ? cur : best,
      )
    : null;
  const bestDelivery: ListingRecommendation | null = bestDeliveryListing
    ? {
        listingId: bestDeliveryListing.id,
        marketplaceName: bestDeliveryListing.marketplaceName ?? '',
        reason: `Fastest estimated dispatch (${bestDeliveryListing.deliveryLabel}) with ${bestDeliveryListing.shippingCost === 0 ? 'free delivery' : formatMoney(bestDeliveryListing.convertedShipping, targetCurrency) + ' shipping'}.`,
      }
    : null;

  const discountedPool = activeListings.filter(
    (l) => l.discountPct > 0 && l.verificationStatus !== 'unverified',
  );
  const biggestDiscountListing = discountedPool.length > 0
    ? discountedPool.reduce((best, cur) => (cur.discountPct > best.discountPct ? cur : best))
    : null;
  const biggestVerifiedDiscount: ListingRecommendation | null = biggestDiscountListing
    ? {
        listingId: biggestDiscountListing.id,
        marketplaceName: biggestDiscountListing.marketplaceName ?? '',
        reason: `${biggestDiscountListing.discountPct}% verified savings off MRP (${formatMoney(biggestDiscountListing.convertedOriginalPrice, targetCurrency)} → ${formatMoney(biggestDiscountListing.convertedPrice, targetCurrency)}).`,
      }
    : null;

  return {
    product,
    targetCurrency,
    selectedCountry,
    listings: enriched,
    lowestVerifiedTotal,
    bestOverallValue,
    bestRated,
    bestDelivery,
    biggestVerifiedDiscount,
    hasVariantWarnings: enriched.some((l) => Boolean(l.variantWarning)),
    priceHistory,
  };
}

export function validateCouponForSubtotal(
  coupon: Coupon,
  subtotalInCouponCurrency: number,
  now: Date = new Date(),
): { valid: boolean; discountAmount: number; reason: string } {
  const expiry = new Date(coupon.expiryDate);
  if (Number.isNaN(expiry.getTime()) || expiry.getTime() < now.getTime()) {
    return { valid: false, discountAmount: 0, reason: `Coupon ${coupon.code} expired on ${coupon.expiryDate.slice(0, 10)}.` };
  }
  if (subtotalInCouponCurrency < coupon.minimumOrder) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Minimum order of ${formatMoney(coupon.minimumOrder, coupon.currency)} required to use ${coupon.code}.`,
    };
  }
  const rawDiscount = coupon.discountType === 'percentage'
    ? (subtotalInCouponCurrency * coupon.discountValue) / 100
    : coupon.discountValue;
  const capped = Math.min(rawDiscount, coupon.maximumDiscount || rawDiscount, subtotalInCouponCurrency);
  const discountAmount = Math.round(capped * 100) / 100;
  return {
    valid: true,
    discountAmount,
    reason: coupon.verificationStatus === 'verified'
      ? `Verified discount of ${formatMoney(discountAmount, coupon.currency)} applied.`
      : `Unverified community coupon estimated at ${formatMoney(discountAmount, coupon.currency)}; confirm at checkout.`,
  };
}

export function getPasswordStrength(password: string): {
  score: number;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
} {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { score, label: 'Weak' };
  if (score === 2) return { score, label: 'Fair' };
  if (score <= 4) return { score, label: 'Good' };
  return { score, label: 'Strong' };
}

export function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
