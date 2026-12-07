import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { describe, it } from 'node:test';
import {
  analyzeProductListings,
  computeVariantWarning,
  convertAmount,
  getDiscountPercent,
  getPasswordStrength,
  isSafeExternalUrl,
  REFERENCE_RATES_FROM_INR,
  validateCouponForSubtotal,
} from './ssaLogic';
import {
  evaluateCodEligibility,
  verifyRazorpayPaymentSignature,
} from '../../server/services/payments/paymentService';
import {
  CATEGORY_THEMES,
  COMPARE_NEUTRAL_THEME,
  NEUTRAL_THEME,
  resolveCategoryTheme,
  slugifyBrand,
} from './categoryThemes';
import {
  auditCatalogImageIntegrity,
  isImageValidForCategory,
  isValidProductImageUrl,
  resolveVerifiedProductImage,
  VERIFIED_IMAGES,
} from '../../server/services/productImageResolver';
import {
  isValidReviewImageUrl,
  validateReviewImageBuffer,
} from '../../server/services/reviewUploadService';
import { buildExpandedSeedCatalog } from '../../server/services/catalogSeed';
import type { Coupon, Marketplace, Product, ProductListing } from '../types/ssa';

describe('ssaLogic pure comparison, COD eligibility & payment verification utilities', () => {
  it('converts currencies deterministically between INR and USD', () => {
    const usd = convertAmount(10000, 'INR', 'USD', REFERENCE_RATES_FROM_INR);
    assert.equal(usd, 119);
    const backInr = convertAmount(119, 'USD', 'INR', REFERENCE_RATES_FROM_INR);
    assert.equal(backInr, 10000);
  });

  it('calculates discount percentage accurately', () => {
    assert.equal(getDiscountPercent(74999, 89999), 17);
    assert.equal(getDiscountPercent(500, 500), 0);
    assert.equal(getDiscountPercent(600, 500), 0);
  });

  it('flags variant mismatches cleanly', () => {
    assert.equal(computeVariantWarning('256GB / Silver', '256GB / Silver'), null);
    const warning = computeVariantWarning('256GB / Silver', '512GB / Silver');
    assert.ok(warning && warning.includes('Variant differs'));
  });

  it('never picks an unverified international estimate as Lowest Verified Total over domestic verified offer', () => {
    const product: Product = {
      id: 'p1',
      name: 'Test Phone',
      brand: 'BrandX',
      modelNumber: 'BX-1',
      category: 'Electronics',
      subcategory: 'Smartphones',
      description: 'Sample smartphone',
      specifications: { RAM: '12GB' },
      images: ['/src/assets/images/ssa_smartphone_flagship_1796609178002.jpg'],
      identifiers: { sku: 'BX1' },
      variants: [{ id: 'v1', label: '256GB' }],
      createdAt: new Date().toISOString(),
    };
    const marketplaces: Marketplace[] = [
      {
        id: 'amazon-in',
        name: 'Amazon India',
        country: 'IN',
        website: 'https://www.amazon.in',
        integrationType: 'authorized-manual',
        supportedCurrencies: ['INR'],
        checkoutMode: 'external-redirect',
        active: true,
      },
      {
        id: 'amazon-us',
        name: 'Amazon US',
        country: 'US',
        website: 'https://www.amazon.com',
        integrationType: 'authorized-manual',
        supportedCurrencies: ['USD'],
        checkoutMode: 'external-redirect',
        active: true,
      },
    ];
    const listings: ProductListing[] = [
      {
        id: 'l-us',
        productId: 'p1',
        marketplaceId: 'amazon-us',
        seller: 'US Store',
        sellerReliabilityScore: 4.5,
        variantLabel: '256GB',
        price: 700,
        originalPrice: 800,
        currency: 'USD',
        shippingCost: 20,
        taxAmount: null,
        taxNote: 'Import duties excluded',
        availability: 'in_stock',
        deliveryEstimateDays: 10,
        deliveryLabel: '10 days',
        returnPolicyDays: 30,
        rating: 4.5,
        reviewCount: 200,
        warranty: 'US Warranty',
        productUrl: 'https://www.amazon.com',
        imageUrl: '/src/assets/images/ssa_smartphone_flagship_1796609178002.jpg',
        lastUpdated: new Date().toISOString(),
        verificationStatus: 'verified',
      },
      {
        id: 'l-in',
        productId: 'p1',
        marketplaceId: 'amazon-in',
        seller: 'Appario',
        sellerReliabilityScore: 4.9,
        variantLabel: '256GB',
        price: 68000,
        originalPrice: 79999,
        currency: 'INR',
        shippingCost: 0,
        taxAmount: 0,
        taxNote: 'Inclusive of GST',
        availability: 'in_stock',
        deliveryEstimateDays: 2,
        deliveryLabel: '2 days',
        returnPolicyDays: 7,
        rating: 4.8,
        reviewCount: 1400,
        warranty: '1 Year India Warranty',
        productUrl: 'https://www.amazon.in',
        imageUrl: '/src/assets/images/ssa_smartphone_flagship_1796609178002.jpg',
        lastUpdated: new Date().toISOString(),
        verificationStatus: 'verified',
      },
    ];

    const analysis = analyzeProductListings({
      product,
      listings,
      marketplaces,
      targetCurrency: 'INR',
      selectedCountry: 'IN',
      rates: {
        base: 'INR',
        rates: REFERENCE_RATES_FROM_INR,
        source: 'cached-reference',
        lastUpdated: new Date().toISOString(),
      },
      priceHistory: [],
    });

    assert.equal(analysis.lowestVerifiedTotal?.listingId, 'l-in');
    assert.equal(analysis.bestOverallValue?.listingId, 'l-in');
    assert.equal(analysis.bestDelivery?.listingId, 'l-in');
    assert.equal(analysis.listings.find((l) => l.id === 'l-us')?.landedCostEstimate, true);
  });

  it('validates active, expired, and minimum-order coupons accurately', () => {
    const activeCoupon: Coupon = {
      id: 'c1',
      code: 'SAVE10',
      marketplaceId: 'amazon-in',
      title: '10% Off',
      description: 'Test',
      discountType: 'percentage',
      discountValue: 10,
      currency: 'INR',
      minimumOrder: 5000,
      maximumDiscount: 1000,
      applicableCategories: ['Electronics'],
      paymentConditions: 'All',
      expiryDate: '2029-12-31T23:59:59.000Z',
      terms: 'Test',
      verificationStatus: 'verified',
      offerType: 'coupon',
    };
    const ok = validateCouponForSubtotal(activeCoupon, 20000);
    assert.equal(ok.valid, true);
    assert.equal(ok.discountAmount, 1000);

    const tooLow = validateCouponForSubtotal(activeCoupon, 1000);
    assert.equal(tooLow.valid, false);

    const expired = validateCouponForSubtotal(
      { ...activeCoupon, expiryDate: '2020-01-01T00:00:00.000Z' },
      20000,
    );
    assert.equal(expired.valid, false);
  });

  it('enforces COD eligibility rules (domestic PIN, ₹50,000 cap, ₹40 fee under ₹999)', () => {
    const sampleListing = {
      codEligible: true,
      currency: 'INR',
    } as ProductListing;

    const lowValue = evaluateCodEligibility({
      subtotalInr: 499,
      country: 'IN',
      postalCode: '560038',
      listings: [sampleListing],
    });
    assert.equal(lowValue.eligible, true);
    assert.equal(lowValue.codFee, 40);

    const freeCod = evaluateCodEligibility({
      subtotalInr: 4999,
      country: 'IN',
      postalCode: '560038',
      listings: [sampleListing],
    });
    assert.equal(freeCod.eligible, true);
    assert.equal(freeCod.codFee, 0);

    const overCap = evaluateCodEligibility({
      subtotalInr: 89999,
      country: 'IN',
      postalCode: '560038',
      listings: [sampleListing],
    });
    assert.equal(overCap.eligible, false);

    const intl = evaluateCodEligibility({
      subtotalInr: 2500,
      country: 'US',
      postalCode: '94105',
      listings: [sampleListing],
    });
    assert.equal(intl.eligible, false);
  });

  it('verifies Razorpay HMAC-SHA256 signatures strictly with constant-time compare', () => {
    const secret = 'test_rzp_secret_12345';
    const orderId = 'order_Test123';
    const paymentId = 'pay_Test999';
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig,
        keySecretOverride: secret,
      }),
      true,
    );
    assert.equal(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: '0'.repeat(64),
        keySecretOverride: secret,
      }),
      false,
    );
    assert.equal(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: 'short',
        keySecretOverride: secret,
      }),
      false,
    );
  });

  it('evaluates password strength and rejects javascript: URLs', () => {
    assert.equal(getPasswordStrength('123').label, 'Weak');
    assert.equal(getPasswordStrength('Str0ng!Pass#2026').label, 'Strong');
    assert.equal(isSafeExternalUrl('https://www.amazon.in/dp/test'), true);
    assert.equal(isSafeExternalUrl('/src/assets/images/test.jpg'), true);
    assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  });

  it('resolves distinct dynamic themes for all 10 categories plus neutral & compare', () => {
    assert.equal(Object.keys(CATEGORY_THEMES).length, 10);
    assert.equal(resolveCategoryTheme(null).bg, NEUTRAL_THEME.bg);
    assert.equal(resolveCategoryTheme('compare').bg, COMPARE_NEUTRAL_THEME.bg);
    assert.equal(resolveCategoryTheme('Electronics').bg, '#EEF4FF');
    assert.equal(resolveCategoryTheme('Fashion').bg, '#FFF5F0');
    assert.equal(resolveCategoryTheme('Beauty & Personal Care').bg, '#FFF0F5');
    assert.equal(resolveCategoryTheme('Home & Kitchen').bg, '#F6F4EC');
    assert.equal(resolveCategoryTheme('Grocery & Food').bg, '#F0F9EE');
    assert.equal(resolveCategoryTheme('Baby & Kids').bg, '#FFF4E9');
    assert.equal(resolveCategoryTheme('Toys & Games').bg, '#FFF9E9');
    assert.equal(resolveCategoryTheme('Sports & Fitness').bg, '#EEF8F1');
    assert.equal(resolveCategoryTheme('Books & Stationery').bg, '#F8F3EA');
    assert.equal(resolveCategoryTheme('Automotive').bg, '#EFF3F8');
    assert.equal(slugifyBrand("L'Oreal Paris"), 'l-oreal-paris');
    assert.equal(slugifyBrand('LEGO'), 'lego');
  });

  it('resolves strictly category-appropriate verified images (zero diaper/LEGO skincare mismatch)', () => {
    const diaperImg = resolveVerifiedProductImage('Baby & Kids', 'Diapers & Wipes', 'Pampers Active Baby Diapers');
    assert.equal(diaperImg, VERIFIED_IMAGES.diapers);
    assert.equal(isImageValidForCategory('Baby & Kids', diaperImg), true);

    const legoImg = resolveVerifiedProductImage('Toys & Games', 'Building Blocks & LEGO', 'LEGO Technic Porsche 911');
    assert.equal(legoImg, VERIFIED_IMAGES.legoToys);
    assert.equal(isImageValidForCategory('Toys & Games', legoImg), true);
    assert.equal(isImageValidForCategory('Toys & Games', VERIFIED_IMAGES.beauty), false);

    const watchImg = resolveVerifiedProductImage('Fashion', 'Watches', 'Seiko 5 Sports Automatic Watch');
    assert.equal(watchImg, VERIFIED_IMAGES.watch);

    const bagImg = resolveVerifiedProductImage('Fashion', 'Bags & Backpacks', 'Samsonite Laptop Backpack');
    assert.equal(bagImg, VERIFIED_IMAGES.backpack);
  });

  it('expanded seed catalog has >= 1,000 products, >= 150 brands, 0 duplicate SKUs, 0 duplicate primary images, and 4 unique angles per product', () => {
    const seeded = buildExpandedSeedCatalog();
    const audit = auditCatalogImageIntegrity(seeded.products);
    assert.ok(audit.totalProducts >= 1000, `Expected >= 1000 products, got ${audit.totalProducts}`);
    assert.ok(audit.distinctBrands >= 150, `Expected >= 150 brands, got ${audit.distinctBrands}`);
    assert.equal(audit.duplicateSkuCount, 0, 'Duplicate SKUs detected in catalog');
    assert.equal(audit.missingImageCount, 0, 'Missing product images detected');
    assert.equal(audit.crossCategoryImageMismatches, 0, 'Cross-category image mismatches detected');
    assert.equal(audit.duplicateImageUrlCount, 0, 'Duplicate primary product images detected');
    assert.ok(seeded.listings.length >= audit.totalProducts * 2, 'Each product must have >= 2 marketplace listings');
    assert.ok(Object.keys(audit.categoryBreakdown).length >= 10, 'All 10 categories must be populated');

    // Every single product must have 4 distinct viewing angle URLs
    for (const product of seeded.products) {
      assert.equal(
        product.images.length,
        4,
        `Product ${product.id} expected 4 gallery images, got ${product.images.length}`,
      );
      const uniqueAngles = new Set(product.images);
      assert.equal(
        uniqueAngles.size,
        4,
        `Product ${product.id} contains duplicate angle URLs inside its own gallery`,
      );
    }

    // Distinct brands/models must have distinct primary images
    const samsung = seeded.products.find((p) => p.id === 'prod-samsung-s25-ultra');
    const iphone = seeded.products.find((p) => p.id === 'prod-apple-iphone-16-pro');
    assert.ok(samsung && iphone);
    assert.notEqual(samsung.images[0], iphone.images[0]);

    const legoProducts = seeded.products.filter((p) => p.brand === 'LEGO').slice(0, 5);
    assert.ok(legoProducts.length >= 3);
    assert.equal(new Set(legoProducts.map((p) => p.images[0])).size, legoProducts.length);
  });

  it('validates review photograph magic bytes and rejects spoofed or unsafe image URLs', () => {
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const validJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const spoofedPng = Buffer.from('<svg onload=alert(1)></svg>', 'utf8');

    assert.equal(validateReviewImageBuffer(validPng, 'image/png').ok, true);
    assert.equal(validateReviewImageBuffer(validJpeg, 'image/jpeg').ok, true);
    assert.equal(validateReviewImageBuffer(spoofedPng, 'image/png').ok, false);
    assert.equal(validateReviewImageBuffer(validPng, 'image/svg+xml').ok, false);
    assert.equal(validateReviewImageBuffer(Buffer.alloc(0), 'image/png').ok, false);

    assert.equal(isValidProductImageUrl('/api/product-images/prod-1/front.svg'), true);
    assert.equal(isValidProductImageUrl('/src/assets/images/test.jpg'), true);
    assert.equal(isValidProductImageUrl('/api/product-images/../etc/passwd'), false);
    assert.equal(isValidProductImageUrl('javascript:alert(1)'), false);
    assert.equal(isValidProductImageUrl('https://127.0.0.1/internal.png'), false);
    assert.equal(isValidProductImageUrl('https://169.254.169.254/latest/meta-data'), false);

    assert.equal(
      isValidReviewImageUrl('/uploads/reviews/abcdef12-3456-7890-abcd-ef1234567890.png'),
      true,
    );
    assert.equal(isValidReviewImageUrl('/uploads/reviews/../../secret.png'), false);
    assert.equal(isValidReviewImageUrl('https://evil.example.com/pic.png'), false);
    assert.equal(isValidReviewImageUrl('https://res.cloudinary.com/demo/image/upload/v1/a.png'), true);
  });
});
