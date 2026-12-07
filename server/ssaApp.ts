import crypto from 'node:crypto';
import fs from 'node:fs';
import express, { type NextFunction, type Response } from 'express';
import helmet from 'helmet';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import {
  analyzeProductListings,
  convertAmount,
  formatMoney,
  getDiscountPercent,
  isSafeExternalUrl,
  validateCouponForSubtotal,
} from '../src/utils/ssaLogic';
import type {
  AddressRecord,
  AddressType,
  AdminStatus,
  BrandSummary,
  CardNetworkType,
  CatalogProductSummary,
  CurrencyCode,
  NotificationItem,
  OrderRecord,
  OrderStatus,
  PaymentMethodType,
  PaymentRecord,
  Product,
  ProductListing,
  ProductReview,
  ProductReviewSummary,
  ReviewGalleryPhoto,
  ReviewImage,
  SupportTicket,
  TrackingEvent,
  UpiAppType,
  UserPublic,
} from '../src/types/ssa';
import { slugifyBrand } from '../src/utils/categoryThemes';
import {
  auditCatalogImageIntegrity,
  buildUniqueProductImageGallery,
  isValidProductImageUrl,
} from './services/productImageResolver';
import {
  renderProductStudioSvg,
  VALID_PRODUCT_ANGLES,
  type ProductMediaAngle,
} from './services/productStudioSvg';
import {
  isCloudinaryConfigured,
  isValidReviewImageUrl,
  MAX_REVIEW_IMAGE_BYTES,
  MAX_REVIEW_IMAGES,
  removeLocalReviewImageIfUnused,
  resolveConfinedReviewFile,
  storeValidatedReviewImage,
} from './services/reviewUploadService';
import { getDatabaseStatus } from './config/db';
import {
  type AuthedRequest,
  clearSessionCookie,
  extractSessionToken,
  hashPasswordBcrypt,
  isCookieMutationCsrfSafe,
  JwtSessionService,
  noSqlSanitizerMiddleware,
  setSessionCookie,
  validateEmailAddress,
  validatePasswordStrength,
  validateUsername,
  verifyPasswordBcrypt,
  verifyPlainSecretTimingSafe,
} from './middleware/auth';
import { getCurrencyRates } from './services/currency/currencyService';
import { generateGeminiText } from './services/gemini/geminiService';
import {
  createRazorpayOrder,
  evaluateCodEligibility,
  getPaymentGatewayStatus,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from './services/payments/paymentService';
import { SsaRepository, type StoredUserRecord } from './services/storeRepository';
import { buildOfficialCourierUrl } from './services/tracking/trackingService';

export interface CreateSsaAppOptions {
  storePath?: string;
  adminPasscodeOverride?: string;
  jwtSecretOverride?: string;
  disableRateLimit?: boolean;
  razorpaySecretOverride?: string;
  razorpayWebhookSecretOverride?: string;
}

function toPublicUser(u: StoredUserRecord): UserPublic {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    username: u.username,
    phone: u.phone ?? '',
    country: u.country,
    preferredCurrency: u.preferredCurrency,
    role: u.role,
    emailVerified: u.emailVerified,
    createdAt: u.createdAt,
  };
}

function getEnvAdminPasscode(override?: string): string | null {
  const raw = override !== undefined ? override : process.env.ADMIN_PASSCODE;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function createSsaApp(options: CreateSsaAppOptions = {}) {
  const app = express();
  const repo = new SsaRepository(options.storePath);
  const jwtService = new JwtSessionService(options.jwtSecretOverride);

  // Security headers compatible with AI Studio iframe preview (no X-Frame-Options)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(express.json({ limit: '512kb' }));
  app.use(noSqlSanitizerMiddleware);

  // Serve unique per-product multi-angle studio visuals before API rate limiter
  app.get('/api/product-images/:productId/:angleFile', (req, res) => {
    const rawAngle = String(req.params.angleFile || '').replace(/\.svg$/i, '').toLowerCase();
    if (!VALID_PRODUCT_ANGLES.includes(rawAngle as ProductMediaAngle)) {
      res.status(404).json({ error: 'Unknown product viewing angle.' });
      return;
    }
    const product = repo.getData().products.find((p) => p.id === req.params.productId);
    if (!product) {
      res.status(404).json({ error: 'Product image not found.' });
      return;
    }
    const svg = renderProductStudioSvg(product, rawAngle as ProductMediaAngle);
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(svg);
  });

  // Serve validated local customer review photographs strictly from confined uploads directory
  app.get('/uploads/reviews/:filename', (req, res) => {
    const resolved = resolveConfinedReviewFile(String(req.params.filename || ''));
    if (!resolved || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Review image not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  if (!options.disableRateLimit) {
    app.use(
      '/api',
      rateLimit({
        windowMs: 60 * 1000,
        limit: 180,
        skip: (req) => req.path.startsWith('/product-images/'),
        standardHeaders: true,
        legacyHeaders: false,
        message: { error: 'Too many requests. Please try again in a minute.' },
      }),
    );
  }

  const reviewPhotoUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
      files: MAX_REVIEW_IMAGES,
      fileSize: MAX_REVIEW_IMAGE_BYTES,
    },
  });

  function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
    const extracted = extractSessionToken(req);
    if (extracted) {
      const claims = jwtService.verify(extracted.token);
      if (claims) {
        req.auth = claims;
        req.token = extracted.token;
        req.authSource = extracted.source;
      }
    }
    next();
  }

  function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
    const extracted = extractSessionToken(req);
    if (!extracted) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());
    if (extracted.source === 'cookie' && isMutation && !isCookieMutationCsrfSafe(req)) {
      res.status(403).json({ error: 'Cross-site request blocked. Please retry from the application.' });
      return;
    }
    const claims = jwtService.verify(extracted.token);
    if (!claims) {
      res.status(401).json({ error: 'Session expired or signed out. Please sign in again.' });
      return;
    }
    req.auth = claims;
    req.token = extracted.token;
    req.authSource = extracted.source;
    next();
  }

  function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
    requireAuth(req, res, () => {
      if (req.auth?.role !== 'admin') {
        res.status(403).json({ error: 'Administrator privileges required.' });
        return;
      }
      next();
    });
  }

  function addNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationItem['type'],
    link?: string,
  ) {
    const data = repo.getData();
    data.notifications.unshift({
      id: `ntf_${crypto.randomUUID()}`,
      userId,
      title,
      message,
      type,
      link,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  function logAdminAction(
    admin: { sub: string; email: string },
    action: string,
    entityType: string,
    entityId: string,
  ) {
    const data = repo.getData();
    data.adminLogs.unshift({
      id: `log_${crypto.randomUUID()}`,
      adminId: admin.sub,
      adminEmail: admin.email,
      action,
      entityType,
      entityId,
      createdAt: new Date().toISOString(),
    });
  }

  let cachedSummaries: CatalogProductSummary[] | null = null;
  let cachedBrands: BrandSummary[] | null = null;
  let cachedMarketplaceSetByProduct: Map<string, Set<string>> | null = null;
  let cachedCategoryCounts: Record<string, number> | null = null;
  let cachedRatesStamp = '';

  function invalidateCatalogCache() {
    cachedSummaries = null;
    cachedBrands = null;
    cachedMarketplaceSetByProduct = null;
    cachedCategoryCounts = null;
    cachedRatesStamp = '';
  }

  async function summarizeCatalogProducts(): Promise<CatalogProductSummary[]> {
    const rates = await getCurrencyRates();
    const stamp = rates.lastUpdated || 'default';
    if (cachedSummaries && cachedRatesStamp === stamp) {
      return cachedSummaries;
    }

    const data = repo.getData();
    const mpMap = new Map(data.marketplaces.map((m) => [m.id, m]));
    const listingsByProduct = new Map<string, ProductListing[]>();
    const mpSetByProduct = new Map<string, Set<string>>();

    for (const l of data.listings) {
      let arr = listingsByProduct.get(l.productId);
      if (!arr) {
        arr = [];
        listingsByProduct.set(l.productId, arr);
      }
      arr.push(l);

      let mpSet = mpSetByProduct.get(l.productId);
      if (!mpSet) {
        mpSet = new Set<string>();
        mpSetByProduct.set(l.productId, mpSet);
      }
      mpSet.add(l.marketplaceId);
    }

    const categoryCounts: Record<string, number> = {};
    const brandMap = new Map<
      string,
      {
        name: string;
        slug: string;
        productCount: number;
        categories: Set<string>;
        subcategories: Set<string>;
        minPriceInr: number;
        maxPriceInr: number;
        ratingSum: number;
        sampleImage: string;
      }
    >();

    const summaries: CatalogProductSummary[] = data.products.map((product) => {
      const listings = listingsByProduct.get(product.id) ?? [];
      const inStock = listings.filter((l) => l.availability !== 'out_of_stock');
      const pool = inStock.length > 0 ? inStock : listings;

      let bestInr = Infinity;
      let highestOriginalInr = 0;
      let maxDiscountPct = 0;
      let ratingSum = 0;
      let totalReviews = 0;
      let bestListing: ProductListing | null = null;

      for (const l of pool) {
        const priceInr = convertAmount(l.price + l.shippingCost, l.currency, 'INR', rates.rates);
        const origInr = convertAmount(l.originalPrice, l.currency, 'INR', rates.rates);
        const disc = getDiscountPercent(l.price, l.originalPrice);
        if (priceInr < bestInr) {
          bestInr = priceInr;
          bestListing = l;
        }
        if (origInr > highestOriginalInr) highestOriginalInr = origInr;
        if (disc > maxDiscountPct) maxDiscountPct = disc;
      }

      for (const l of listings) {
        ratingSum += l.rating * Math.max(1, l.reviewCount);
        totalReviews += l.reviewCount;
      }

      const customerReviews = data.reviews.filter((r) => r.productId === product.id);
      let avgRating: number;
      if (customerReviews.length > 0) {
        const custSum = customerReviews.reduce((acc, r) => acc + r.rating, 0);
        avgRating = Math.round((custSum / customerReviews.length) * 10) / 10;
        totalReviews = customerReviews.length;
      } else {
        avgRating = totalReviews > 0
          ? Math.round((ratingSum / totalReviews) * 10) / 10
          : listings[0]?.rating ?? 4.6;
      }
      const bestMp = bestListing ? mpMap.get(bestListing.marketplaceId) : null;
      const lowestPriceInr = Number.isFinite(bestInr) ? bestInr : 0;

      categoryCounts[product.category] = (categoryCounts[product.category] ?? 0) + 1;

      const bSlug = slugifyBrand(product.brand);
      let bEntry = brandMap.get(bSlug);
      if (!bEntry) {
        bEntry = {
          name: product.brand,
          slug: bSlug,
          productCount: 0,
          categories: new Set<string>(),
          subcategories: new Set<string>(),
          minPriceInr: lowestPriceInr || Infinity,
          maxPriceInr: lowestPriceInr || 0,
          ratingSum: 0,
          sampleImage: product.images[0] ?? '',
        };
        brandMap.set(bSlug, bEntry);
      }
      bEntry.productCount += 1;
      bEntry.categories.add(product.category);
      bEntry.subcategories.add(product.subcategory);
      if (lowestPriceInr > 0 && lowestPriceInr < bEntry.minPriceInr) bEntry.minPriceInr = lowestPriceInr;
      if (lowestPriceInr > bEntry.maxPriceInr) bEntry.maxPriceInr = lowestPriceInr;
      bEntry.ratingSum += avgRating;
      if (!bEntry.sampleImage && product.images[0]) bEntry.sampleImage = product.images[0];

      return {
        ...product,
        lowestPriceInr,
        highestOriginalInr: highestOriginalInr || lowestPriceInr,
        maxDiscountPct,
        averageRating: avgRating,
        totalReviews,
        listingCount: listings.length,
        inStockCount: inStock.length,
        bestMarketplaceName: bestMp?.name ?? 'Verified Store',
        bestListingId: bestListing?.id ?? '',
      };
    });

    const brandsList: BrandSummary[] = Array.from(brandMap.values())
      .map((b) => {
        const sortedCategories = Array.from(b.categories).sort();
        return {
          name: b.name,
          slug: b.slug,
          productCount: b.productCount,
          categories: sortedCategories,
          subcategories: Array.from(b.subcategories).sort(),
          minPriceInr: Number.isFinite(b.minPriceInr) ? Math.round(b.minPriceInr) : 0,
          maxPriceInr: Math.round(b.maxPriceInr),
          averageRating: Math.round((b.ratingSum / Math.max(1, b.productCount)) * 10) / 10,
          sampleImage: b.sampleImage,
          primaryCategory: sortedCategories[0] || 'Electronics',
        };
      })
      .sort((a, b) => b.productCount - a.productCount || a.name.localeCompare(b.name));

    cachedSummaries = summaries;
    cachedBrands = brandsList;
    cachedMarketplaceSetByProduct = mpSetByProduct;
    cachedCategoryCounts = categoryCounts;
    cachedRatesStamp = stamp;

    return summaries;
  }

  async function getCachedBrands(): Promise<BrandSummary[]> {
    await summarizeCatalogProducts();
    return cachedBrands ?? [];
  }

  function matchesMultiTokenQuery(p: CatalogProductSummary, qLower: string): number {
    if (!qLower) return 1;
    const tokens = qLower.split(/\s+/).filter(Boolean);
    const nameLower = p.name.toLowerCase();
    const brandLower = p.brand.toLowerCase();
    const catLower = `${p.category} ${p.subcategory}`.toLowerCase();
    const hay = `${nameLower} ${brandLower} ${p.modelNumber.toLowerCase()} ${catLower} ${p.description.toLowerCase()} ${Object.values(p.specifications).join(' ').toLowerCase()}`;

    for (const token of tokens) {
      if (!hay.includes(token)) return 0;
    }

    let score = 1;
    if (nameLower.includes(qLower)) score += 10;
    if (brandLower === qLower || brandLower.includes(qLower)) score += 8;
    for (const token of tokens) {
      if (brandLower.includes(token)) score += 4;
      if (nameLower.includes(token)) score += 3;
      if (catLower.includes(token)) score += 2;
    }
    return score;
  }

  // ---- HEALTH & SYSTEM STATUS ----
  app.get('/api/health', async (_req, res) => {
    const db = getDatabaseStatus();
    const rates = await getCurrencyRates();
    const paymentStatus = getPaymentGatewayStatus();
    const brands = await getCachedBrands();
    res.json({
      status: 'ok',
      app: 'Smart Shopping Assistant',
      database: db,
      geminiConfigured: Boolean(
        process.env.GEMINI_API_KEY?.trim() &&
          process.env.GEMINI_API_KEY?.trim() !== 'MY_GEMINI_API_KEY',
      ),
      adminConfiguredViaEnv: Boolean(getEnvAdminPasscode(options.adminPasscodeOverride)),
      razorpayConfigured: paymentStatus.razorpayConfigured,
      currencyRateSource: rates.source,
      products: repo.getData().products.length,
      brands: brands.length,
      marketplaces: repo.getData().marketplaces.length,
    });
  });

  // ---- 1. AUTHENTICATION ----
  app.post('/api/auth/register', async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = validateEmailAddress(req.body?.email);
    const username = validateUsername(req.body?.username);
    const password = validatePasswordStrength(req.body?.password);
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 20) : '';
    const country = typeof req.body?.country === 'string' && req.body.country.trim()
      ? req.body.country.trim().toUpperCase()
      : 'IN';
    const preferredCurrency = (
      typeof req.body?.preferredCurrency === 'string' && req.body.preferredCurrency.trim()
        ? req.body.preferredCurrency.trim().toUpperCase()
        : 'INR'
    ) as CurrencyCode;

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!email) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!username) {
      res.status(400).json({ error: 'Username must be 3–30 characters (letters, numbers, ., _, -).' });
      return;
    }
    if (!password) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const data = repo.getData();
    if (data.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    if (data.users.some((u) => u.username === username)) {
      res.status(409).json({ error: 'This username is already taken.' });
      return;
    }

    const passwordHash = await hashPasswordBcrypt(password);
    const user: StoredUserRecord = {
      id: `usr_${crypto.randomUUID()}`,
      name,
      email,
      username,
      phone,
      passwordHash,
      country,
      preferredCurrency,
      role: 'user',
      emailVerified: false,
      recentSearches: [],
      recentlyViewedIds: [],
      createdAt: new Date().toISOString(),
    };
    data.users.push(user);
    data.carts[user.id] = [];
    data.wishlists[user.id] = [];
    addNotification(
      user.id,
      'Welcome to Smart Shopping Assistant',
      'Compare prices across Indian and global marketplaces, save delivery addresses, and track your orders securely.',
      'security',
      '/dashboard',
    );
    repo.save();

    const token = jwtService.sign({
      sub: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
    }, true);
    setSessionCookie(req, res, token, true);

    res.status(201).json({ token, user: toPublicUser(user) });
  });

  app.post('/api/auth/login', async (req, res) => {
    const identifier = typeof req.body?.identifier === 'string'
      ? req.body.identifier.trim().toLowerCase()
      : typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = req.body?.rememberMe !== false;

    if (!identifier || !password) {
      res.status(400).json({ error: 'Email or username and password are required.' });
      return;
    }

    const data = repo.getData();
    const user = data.users.find((u) => u.email === identifier || u.username === identifier);
    if (!user || !(await verifyPasswordBcrypt(password, user.passwordHash))) {
      res.status(401).json({ error: 'Invalid credentials. Check your email/username and password.' });
      return;
    }

    const token = jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role,
      },
      rememberMe,
    );
    setSessionCookie(req, res, token, rememberMe);

    res.json({ token, user: toPublicUser(user) });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    if (req.token) {
      jwtService.revoke(req.token);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/session', (req, res) => {
    const extracted = extractSessionToken(req);
    if (!extracted) {
      res.json({ authenticated: false, user: null });
      return;
    }
    const payload = jwtService.verify(extracted.token);
    if (!payload) {
      clearSessionCookie(req, res);
      res.json({ authenticated: false, user: null });
      return;
    }
    if (payload.role === 'admin' && payload.sub === 'admin_console') {
      res.json({
        authenticated: true,
        token: extracted.token,
        user: {
          id: 'admin_console',
          name: payload.name,
          email: payload.email,
          username: 'admin',
          country: 'IN',
          preferredCurrency: 'INR',
          role: 'admin',
          emailVerified: true,
          createdAt: new Date().toISOString(),
        } satisfies UserPublic,
      });
      return;
    }
    const user = repo.getData().users.find((u) => u.id === payload.sub);
    if (!user) {
      clearSessionCookie(req, res);
      res.json({ authenticated: false, user: null });
      return;
    }
    res.json({
      authenticated: true,
      token: extracted.token,
      user: toPublicUser(user),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const auth = req.auth!;
    if (auth.role === 'admin' && auth.sub === 'admin_console') {
      res.json({
        token: req.token,
        user: {
          id: 'admin_console',
          name: auth.name,
          email: auth.email,
          username: 'admin',
          country: 'IN',
          preferredCurrency: 'INR',
          role: 'admin',
          emailVerified: true,
          createdAt: new Date().toISOString(),
        } satisfies UserPublic,
      });
      return;
    }

    const user = repo.getData().users.find((u) => u.id === auth.sub);
    if (!user) {
      res.status(401).json({ error: 'User account not found.' });
      return;
    }
    res.json({
      token: req.token,
      user: toPublicUser(user),
      recentSearches: user.recentSearches,
      recentlyViewedIds: user.recentlyViewedIds,
    });
  });

  app.put('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
    const user = repo.getData().users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }
    if (typeof req.body?.name === 'string' && req.body.name.trim().length >= 2) {
      user.name = req.body.name.trim().slice(0, 80);
    }
    if (typeof req.body?.phone === 'string') {
      user.phone = req.body.phone.trim().slice(0, 20);
    }
    if (typeof req.body?.country === 'string' && req.body.country.trim()) {
      user.country = req.body.country.trim().toUpperCase();
    }
    if (typeof req.body?.preferredCurrency === 'string' && req.body.preferredCurrency.trim()) {
      user.preferredCurrency = req.body.preferredCurrency.trim().toUpperCase() as CurrencyCode;
    }
    repo.save();
    res.json({ user: toPublicUser(user) });
  });

  // ---- 1B. SAVED DELIVERY ADDRESSES ----
  app.get('/api/addresses', requireAuth, (req: AuthedRequest, res) => {
    const addresses = repo
      .getData()
      .addresses.filter((a) => a.userId === req.auth!.sub)
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.updatedAt.localeCompare(a.updatedAt));
    res.json({ addresses });
  });

  app.post('/api/addresses', requireAuth, (req: AuthedRequest, res) => {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const street = typeof req.body?.street === 'string' ? req.body.street.trim() : '';
    const city = typeof req.body?.city === 'string' ? req.body.city.trim() : '';
    const state = typeof req.body?.state === 'string' ? req.body.state.trim() : '';
    const postalCode = typeof req.body?.postalCode === 'string' ? req.body.postalCode.trim() : '';
    const country = typeof req.body?.country === 'string' && req.body.country.trim()
      ? req.body.country.trim().toUpperCase()
      : 'IN';
    const rawType = typeof req.body?.addressType === 'string' ? req.body.addressType.trim() : 'Home';
    const addressType: AddressType = rawType === 'Work' || rawType === 'Other' ? rawType : 'Home';
    const requestedDefault = Boolean(req.body?.isDefault);

    if (fullName.length < 2 || phone.length < 7 || street.length < 4 || city.length < 2 || state.length < 2 || postalCode.length < 4) {
      res.status(400).json({
        error: 'Please fill in full name, valid phone number, street address, city, state, and PIN/postal code.',
      });
      return;
    }

    const data = repo.getData();
    const userAddresses = data.addresses.filter((a) => a.userId === req.auth!.sub);
    const makeDefault = requestedDefault || userAddresses.length === 0;
    if (makeDefault) {
      for (const a of userAddresses) a.isDefault = false;
    }

    const now = new Date().toISOString();
    const address: AddressRecord = {
      id: `addr_${crypto.randomUUID()}`,
      userId: req.auth!.sub,
      fullName: fullName.slice(0, 80),
      phone: phone.slice(0, 20),
      street: street.slice(0, 200),
      city: city.slice(0, 60),
      state: state.slice(0, 60),
      postalCode: postalCode.slice(0, 16),
      country,
      addressType,
      isDefault: makeDefault,
      createdAt: now,
      updatedAt: now,
    };
    data.addresses.unshift(address);
    repo.save();

    const updated = data.addresses
      .filter((a) => a.userId === req.auth!.sub)
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.updatedAt.localeCompare(a.updatedAt));
    res.status(201).json({ address, addresses: updated });
  });

  app.put('/api/addresses/:id', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const addr = data.addresses.find((a) => a.id === req.params.id && a.userId === req.auth!.sub);
    if (!addr) {
      res.status(404).json({ error: 'Saved address not found.' });
      return;
    }
    if (typeof req.body?.fullName === 'string' && req.body.fullName.trim().length >= 2) {
      addr.fullName = req.body.fullName.trim().slice(0, 80);
    }
    if (typeof req.body?.phone === 'string' && req.body.phone.trim().length >= 7) {
      addr.phone = req.body.phone.trim().slice(0, 20);
    }
    if (typeof req.body?.street === 'string' && req.body.street.trim().length >= 4) {
      addr.street = req.body.street.trim().slice(0, 200);
    }
    if (typeof req.body?.city === 'string' && req.body.city.trim().length >= 2) {
      addr.city = req.body.city.trim().slice(0, 60);
    }
    if (typeof req.body?.state === 'string' && req.body.state.trim().length >= 2) {
      addr.state = req.body.state.trim().slice(0, 60);
    }
    if (typeof req.body?.postalCode === 'string' && req.body.postalCode.trim().length >= 4) {
      addr.postalCode = req.body.postalCode.trim().slice(0, 16);
    }
    if (typeof req.body?.country === 'string' && req.body.country.trim()) {
      addr.country = req.body.country.trim().toUpperCase();
    }
    if (req.body?.addressType === 'Home' || req.body?.addressType === 'Work' || req.body?.addressType === 'Other') {
      addr.addressType = req.body.addressType;
    }
    if (req.body?.isDefault === true) {
      for (const a of data.addresses) {
        if (a.userId === req.auth!.sub) a.isDefault = a.id === addr.id;
      }
    }
    addr.updatedAt = new Date().toISOString();
    repo.save();

    const updated = data.addresses
      .filter((a) => a.userId === req.auth!.sub)
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.updatedAt.localeCompare(a.updatedAt));
    res.json({ address: addr, addresses: updated });
  });

  app.delete('/api/addresses/:id', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const idx = data.addresses.findIndex((a) => a.id === req.params.id && a.userId === req.auth!.sub);
    if (idx === -1) {
      res.status(404).json({ error: 'Saved address not found.' });
      return;
    }
    const [removed] = data.addresses.splice(idx, 1);
    const remaining = data.addresses.filter((a) => a.userId === req.auth!.sub);
    if (removed.isDefault && remaining.length > 0) {
      remaining[0].isDefault = true;
    }
    repo.save();
    res.json({
      ok: true,
      addresses: remaining.sort(
        (a, b) => Number(b.isDefault) - Number(a.isDefault) || b.updatedAt.localeCompare(a.updatedAt),
      ),
    });
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    const email = validateEmailAddress(req.body?.email);
    if (!email) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    const data = repo.getData();
    const user = data.users.find((u) => u.email === email);
    if (user) {
      const rawToken = crypto.randomBytes(16).toString('hex');
      user.resetTokenHash = await hashPasswordBcrypt(rawToken);
      user.resetTokenExpiresAt = Date.now() + 1000 * 60 * 30;
      addNotification(
        user.id,
        'Password reset requested',
        'A password reset request was created for your account. Ignore if this was not you.',
        'security',
      );
      repo.save();
      res.json({
        ok: true,
        message:
          'Password reset instructions generated. Configure an email provider (SMTP) in production to deliver reset links automatically.',
        emailDeliveryConfigured: false,
      });
      return;
    }
    res.json({
      ok: true,
      message: 'If an account matches that email, password reset instructions have been prepared.',
      emailDeliveryConfigured: false,
    });
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    const email = validateEmailAddress(req.body?.email);
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const newPassword = validatePasswordStrength(req.body?.newPassword);
    if (!email || !token || !newPassword) {
      res.status(400).json({ error: 'Email, reset token, and new password (8+ chars) are required.' });
      return;
    }
    const user = repo.getData().users.find((u) => u.email === email);
    if (
      !user ||
      !user.resetTokenHash ||
      !user.resetTokenExpiresAt ||
      Date.now() > user.resetTokenExpiresAt ||
      !(await verifyPasswordBcrypt(token, user.resetTokenHash))
    ) {
      res.status(400).json({ error: 'Invalid or expired reset token.' });
      return;
    }
    user.passwordHash = await hashPasswordBcrypt(newPassword);
    user.resetTokenHash = null;
    user.resetTokenExpiresAt = null;
    repo.save();
    res.json({ ok: true, message: 'Password updated successfully. You can now sign in.' });
  });

  // ---- 2. CURRENCY ----
  app.get('/api/currency/rates', async (_req, res) => {
    const rates = await getCurrencyRates();
    res.json(rates);
  });

  app.get('/api/currency/convert', async (req, res) => {
    const amount = Number(req.query.amount);
    const from = (typeof req.query.from === 'string' ? req.query.from.toUpperCase() : 'INR') as CurrencyCode;
    const to = (typeof req.query.to === 'string' ? req.query.to.toUpperCase() : 'USD') as CurrencyCode;
    if (!Number.isFinite(amount) || amount < 0) {
      res.status(400).json({ error: 'Amount must be a non-negative number.' });
      return;
    }
    const rates = await getCurrencyRates();
    const converted = convertAmount(amount, from, to, rates.rates);
    res.json({
      amount,
      from,
      to,
      converted,
      formattedOriginal: formatMoney(amount, from),
      formattedConverted: formatMoney(converted, to),
      source: rates.source,
      lastUpdated: rates.lastUpdated,
      note: 'Currency conversion excludes potential international shipping, customs duties, import taxes, and card FX fees.',
    });
  });

  // ---- 3. PRODUCTS, CATEGORIES, SEARCH, COMPARISON ----
  app.get('/api/products/categories', (_req, res) => {
    const data = repo.getData();
    res.json({
      categories: data.categories,
      marketplaces: data.marketplaces.filter((m) => m.active),
    });
  });

  app.get('/api/products/search', optionalAuth, async (req: AuthedRequest, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const limitParam = Number(req.query.limit);
    const maxResults = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(100, Math.floor(limitParam)) : 48;
    const summaries = await summarizeCatalogProducts();

    let matched: CatalogProductSummary[];
    if (q) {
      const scored: Array<{ item: CatalogProductSummary; score: number }> = [];
      for (const p of summaries) {
        const s = matchesMultiTokenQuery(p, q);
        if (s > 0) scored.push({ item: p, score: s });
      }
      scored.sort((a, b) => b.score - a.score || b.item.averageRating - a.item.averageRating);
      matched = scored.map((s) => s.item);
    } else {
      matched = summaries;
    }

    if (q && req.auth) {
      const user = repo.getData().users.find((u) => u.id === req.auth!.sub);
      if (user) {
        user.recentSearches = [q, ...user.recentSearches.filter((s) => s !== q)].slice(0, 8);
        repo.save();
      }
    }

    const suggestions = matched.slice(0, 8).map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      lowestPriceInr: p.lowestPriceInr,
    }));

    res.json({
      query: q,
      products: matched.slice(0, maxResults),
      totalMatches: matched.length,
      suggestions,
      popularSearches: [
        'iPhone 16',
        'LEGO Technic',
        'Air Fryer',
        'CeraVe Sunscreen',
        'Nike Running',
        'Atomic Habits',
      ],
    });
  });

  app.get('/api/brands', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const letter = typeof req.query.letter === 'string' ? req.query.letter.trim().toUpperCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'products_desc';

    const allBrands = await getCachedBrands();
    const totalProducts = repo.getData().products.length;

    let filtered = allBrands.filter((b) => {
      if (category && category !== 'All') {
        const hasCat = b.categories.some((c) => c.toLowerCase() === category.toLowerCase());
        if (!hasCat) return false;
      }
      if (q) {
        const hay = `${b.name} ${b.categories.join(' ')} ${b.subcategories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (letter && letter !== 'ALL') {
        const first = b.name.charAt(0).toUpperCase();
        if (letter === '0-9') {
          if (!/^[0-9]/.test(first)) return false;
        } else if (first !== letter) {
          return false;
        }
      }
      return true;
    });

    filtered = [...filtered];
    switch (sort) {
      case 'name_asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'rating_desc':
        filtered.sort((a, b) => b.averageRating - a.averageRating || b.productCount - a.productCount);
        break;
      case 'products_desc':
      default:
        filtered.sort((a, b) => b.productCount - a.productCount || a.name.localeCompare(b.name));
        break;
    }

    res.json({
      brands: filtered,
      total: filtered.length,
      totalCatalogBrands: allBrands.length,
      totalProducts,
    });
  });

  app.get('/api/brands/:slug', async (req, res) => {
    const slugParam = String(req.params.slug || '').trim().toLowerCase();
    const allBrands = await getCachedBrands();
    const brand = allBrands.find(
      (b) => b.slug === slugParam || b.name.toLowerCase() === slugParam,
    );
    if (!brand) {
      res.status(404).json({ error: 'Brand not found.' });
      return;
    }

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Infinity;
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'best_value';
    const pageRaw = Number(req.query.page);
    const limitRaw = Number(req.query.limit);
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
    const limit = Number.isFinite(limitRaw) && limitRaw >= 1 ? Math.min(100, Math.floor(limitRaw)) : 24;

    const summaries = await summarizeCatalogProducts();
    let products = summaries.filter((p) => {
      if (slugifyBrand(p.brand) !== brand.slug) return false;
      if (category && category !== 'All' && p.category.toLowerCase() !== category.toLowerCase()) return false;
      if (Number.isFinite(minPrice) && minPrice > 0 && p.lowestPriceInr < minPrice) return false;
      if (Number.isFinite(maxPrice) && maxPrice < Infinity && p.lowestPriceInr > maxPrice) return false;
      return true;
    });

    switch (sort) {
      case 'price_asc':
        products.sort((a, b) => a.lowestPriceInr - b.lowestPriceInr);
        break;
      case 'price_desc':
        products.sort((a, b) => b.lowestPriceInr - a.lowestPriceInr);
        break;
      case 'rating_desc':
        products.sort((a, b) => b.averageRating - a.averageRating || b.totalReviews - a.totalReviews);
        break;
      case 'discount_desc':
        products.sort((a, b) => b.maxDiscountPct - a.maxDiscountPct);
        break;
      case 'best_value':
      default:
        products.sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.averageRating - a.averageRating);
        break;
    }

    const total = products.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const paged = products.slice(startIdx, startIdx + limit);

    res.json({
      brand,
      products: paged,
      total,
      page: safePage,
      limit,
      totalPages,
      hasMore: safePage < totalPages,
      categories: brand.categories,
    });
  });

  app.get('/api/products', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const subcategory = typeof req.query.subcategory === 'string' ? req.query.subcategory.trim() : '';
    const brand = typeof req.query.brand === 'string' ? req.query.brand.trim().toLowerCase() : '';
    const brandsParam = typeof req.query.brands === 'string' ? req.query.brands.trim() : '';
    const selectedBrands = brandsParam
      ? new Set(
          brandsParam
            .split(',')
            .map((b) => b.trim().toLowerCase())
            .filter(Boolean),
        )
      : null;
    const marketplace = typeof req.query.marketplace === 'string' ? req.query.marketplace.trim() : '';
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Infinity;
    const minRating = req.query.minRating ? Number(req.query.minRating) : 0;
    const minDiscount = req.query.minDiscount ? Number(req.query.minDiscount) : 0;
    const inStockOnly = req.query.inStock === 'true';
    const trendingOnly = req.query.trending === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'best_value';

    const pageRaw = Number(req.query.page);
    const limitQuery = typeof req.query.limit === 'string' ? req.query.limit.trim().toLowerCase() : '';
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
    let limit = 24;
    if (limitQuery === 'all') {
      limit = 2000;
    } else if (limitQuery) {
      const parsed = Number(limitQuery);
      if (Number.isFinite(parsed) && parsed >= 1) {
        limit = Math.min(200, Math.floor(parsed));
      }
    }

    const allSummaries = await summarizeCatalogProducts();
    const mpMap = cachedMarketplaceSetByProduct ?? new Map<string, Set<string>>();

    // Compute available brands within active category (or globally if All)
    const availableBrandsSet = new Set<string>();
    for (const p of allSummaries) {
      if (!category || category === 'All' || p.category.toLowerCase() === category.toLowerCase()) {
        availableBrandsSet.add(p.brand);
      }
    }

    let products = allSummaries.filter((p) => {
      if (category && category !== 'All' && p.category.toLowerCase() !== category.toLowerCase()) return false;
      if (subcategory && p.subcategory.toLowerCase() !== subcategory.toLowerCase()) return false;
      if (brand && !p.brand.toLowerCase().includes(brand)) return false;
      if (selectedBrands && selectedBrands.size > 0 && !selectedBrands.has(p.brand.toLowerCase())) return false;
      if (trendingOnly && !p.trending) return false;
      if (inStockOnly && p.inStockCount === 0) return false;
      if (Number.isFinite(minPrice) && minPrice > 0 && p.lowestPriceInr < minPrice) return false;
      if (Number.isFinite(maxPrice) && maxPrice < Infinity && p.lowestPriceInr > maxPrice) return false;
      if (Number.isFinite(minRating) && minRating > 0 && p.averageRating < minRating) return false;
      if (Number.isFinite(minDiscount) && minDiscount > 0 && p.maxDiscountPct < minDiscount) return false;
      if (marketplace) {
        const mps = mpMap.get(p.id);
        if (!mps || !mps.has(marketplace)) return false;
      }
      if (q && matchesMultiTokenQuery(p, q) === 0) return false;
      return true;
    });

    products = [...products];
    switch (sort) {
      case 'price_asc':
        products.sort((a, b) => a.lowestPriceInr - b.lowestPriceInr);
        break;
      case 'price_desc':
        products.sort((a, b) => b.lowestPriceInr - a.lowestPriceInr);
        break;
      case 'rating_desc':
        products.sort((a, b) => b.averageRating - a.averageRating || b.totalReviews - a.totalReviews);
        break;
      case 'reviews_desc':
        products.sort((a, b) => b.totalReviews - a.totalReviews);
        break;
      case 'discount_desc':
        products.sort((a, b) => b.maxDiscountPct - a.maxDiscountPct);
        break;
      case 'newest':
        products.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case 'best_value':
      default:
        products.sort(
          (a, b) =>
            (b.trending ? 1 : 0) - (a.trending ? 1 : 0) ||
            b.maxDiscountPct - a.maxDiscountPct ||
            b.averageRating - a.averageRating,
        );
        break;
    }

    const total = products.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const paged = products.slice(startIdx, startIdx + limit);

    res.json({
      products: paged,
      total,
      page: safePage,
      limit,
      totalPages,
      hasMore: safePage < totalPages,
      brands: Array.from(availableBrandsSet).sort(),
      categoryCounts: cachedCategoryCounts ?? {},
    });
  });

  app.get('/api/products/:id', optionalAuth, async (req: AuthedRequest, res) => {
    const data = repo.getData();
    const product = data.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    if (req.auth) {
      const user = data.users.find((u) => u.id === req.auth!.sub);
      if (user) {
        user.recentlyViewedIds = [
          product.id,
          ...user.recentlyViewedIds.filter((id) => id !== product.id),
        ].slice(0, 8);
        repo.save();
      }
    }

    const currency = (
      typeof req.query.currency === 'string' ? req.query.currency.toUpperCase() : 'INR'
    ) as CurrencyCode;
    const country = typeof req.query.country === 'string' ? req.query.country.toUpperCase() : 'IN';
    const rates = await getCurrencyRates();
    const listings = data.listings.filter((l) => l.productId === product.id);
    const priceHistory = data.priceHistory.filter((h) => h.productId === product.id);

    const analysis = analyzeProductListings({
      product,
      listings,
      marketplaces: data.marketplaces,
      targetCurrency: currency,
      selectedCountry: country,
      rates,
      priceHistory,
    });

    res.json({ product, analysis, rates });
  });

  app.get('/api/products/:id/listings', async (req, res) => {
    const data = repo.getData();
    const product = data.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const currency = (
      typeof req.query.currency === 'string' ? req.query.currency.toUpperCase() : 'INR'
    ) as CurrencyCode;
    const country = typeof req.query.country === 'string' ? req.query.country.toUpperCase() : 'IN';
    const rates = await getCurrencyRates();
    const listings = data.listings.filter((l) => l.productId === product.id);
    const priceHistory = data.priceHistory.filter((h) => h.productId === product.id);
    const analysis = analyzeProductListings({
      product,
      listings,
      marketplaces: data.marketplaces,
      targetCurrency: currency,
      selectedCountry: country,
      rates,
      priceHistory,
    });
    res.json({ listings: analysis.listings, analysis });
  });

  // ============================================================================
  // CUSTOMER PRODUCT REVIEWS & PHOTO UPLOADS
  // ============================================================================
  function buildProductReviewSummary(productId: string): ProductReviewSummary {
    const productReviews = repo.getData().reviews.filter((r) => r.productId === productId);
    const dist: Record<'5' | '4' | '3' | '2' | '1', number> = {
      '5': 0,
      '4': 0,
      '3': 0,
      '2': 0,
      '1': 0,
    };
    let ratingSum = 0;
    let photoReviewCount = 0;
    const allReviewPhotos: ReviewGalleryPhoto[] = [];

    const sortedNewest = [...productReviews].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    for (const r of sortedNewest) {
      const clamped = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
      dist[String(clamped) as '1' | '2' | '3' | '4' | '5'] += 1;
      ratingSum += r.rating;
      if (r.images.length > 0) {
        photoReviewCount += 1;
        for (const img of r.images) {
          allReviewPhotos.push({
            url: img.url,
            reviewId: r.id,
            username: r.username,
            rating: r.rating,
            title: r.title,
            comment: r.comment,
            verifiedPurchase: r.verifiedPurchase,
            createdAt: r.createdAt,
          });
        }
      }
    }

    const totalReviews = productReviews.length;
    const averageRating = totalReviews > 0 ? Math.round((ratingSum / totalReviews) * 10) / 10 : 0;
    return {
      averageRating,
      totalReviews,
      ratingDistribution: dist,
      photoReviewCount,
      allReviewPhotos,
    };
  }

  function syncProductCustomerRating(productId: string): ProductReviewSummary {
    const summary = buildProductReviewSummary(productId);
    const product = repo.getData().products.find((p) => p.id === productId);
    if (product) {
      product.averageRating = summary.averageRating;
      product.reviewCount = summary.totalReviews;
    }
    invalidateCatalogCache();
    return summary;
  }

  function decorateReviewForViewer(review: ProductReview, viewerId?: string): ProductReview {
    return {
      ...review,
      helpfulCount: review.helpfulUsers.length,
      isOwner: Boolean(viewerId && review.userId === viewerId),
      hasMarkedHelpful: Boolean(viewerId && review.helpfulUsers.includes(viewerId)),
    };
  }

  function sanitizeReviewImagesInput(raw: unknown): { ok: true; images: ReviewImage[] } | { ok: false; error: string } {
    if (raw === undefined || raw === null) return { ok: true, images: [] };
    if (!Array.isArray(raw)) {
      return { ok: false, error: 'Review images must be provided as an array.' };
    }
    if (raw.length > MAX_REVIEW_IMAGES) {
      return { ok: false, error: `You can attach at most ${MAX_REVIEW_IMAGES} photographs per review.` };
    }
    const clean: ReviewImage[] = [];
    for (const item of raw) {
      const url = typeof item === 'string' ? item.trim() : typeof item?.url === 'string' ? item.url.trim() : '';
      if (!isValidReviewImageUrl(url)) {
        return { ok: false, error: 'One or more uploaded review photo URLs are invalid.' };
      }
      clean.push({
        url,
        publicId: typeof item?.publicId === 'string' ? item.publicId : undefined,
        mimeType: typeof item?.mimeType === 'string' ? item.mimeType : 'image/jpeg',
        sizeBytes: typeof item?.sizeBytes === 'number' && Number.isFinite(item.sizeBytes) ? item.sizeBytes : 0,
        storageProvider: item?.storageProvider === 'cloudinary' ? 'cloudinary' : 'local_uploads',
      });
    }
    return { ok: true, images: clean };
  }

  app.post('/api/reviews/upload', requireAuth, (req: AuthedRequest, res) => {
    reviewPhotoUpload.array('photos', MAX_REVIEW_IMAGES)(req, res, async (uploadErr: unknown) => {
      if (uploadErr) {
        if (uploadErr instanceof multer.MulterError) {
          if (uploadErr.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({ error: 'Each photograph must be 5 MB or smaller.' });
            return;
          }
          if (uploadErr.code === 'LIMIT_FILE_COUNT' || uploadErr.code === 'LIMIT_UNEXPECTED_FILE') {
            res.status(400).json({ error: `You can upload at most ${MAX_REVIEW_IMAGES} photographs.` });
            return;
          }
          res.status(400).json({ error: uploadErr.message || 'Invalid photo upload.' });
          return;
        }
        res.status(400).json({ error: 'Failed to process uploaded files.' });
        return;
      }

      const files = (req as AuthedRequest & { files?: Express.Multer.File[] }).files ?? [];
      if (files.length === 0) {
        res.status(400).json({ error: 'Please select at least one photograph to upload.' });
        return;
      }
      if (files.length > MAX_REVIEW_IMAGES) {
        res.status(400).json({ error: `You can upload at most ${MAX_REVIEW_IMAGES} photographs.` });
        return;
      }

      try {
        const uploaded: ReviewImage[] = [];
        for (const file of files) {
          const stored = await storeValidatedReviewImage(file.buffer, file.mimetype);
          uploaded.push(stored);
        }
        res.status(201).json({
          images: uploaded,
          storageProvider: isCloudinaryConfigured() ? 'cloudinary' : 'local_uploads',
        });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Failed to validate and store review photographs.',
        });
      }
    });
  });

  app.get('/api/products/:id/reviews', optionalAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const product = data.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const viewerId = req.auth?.sub;
    const ratingFilter = typeof req.query.rating === 'string' ? req.query.rating.trim() : 'all';
    const withPhotos = req.query.withPhotos === 'true' || req.query.withPhotos === '1';
    const sortBy = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';

    const allProductReviews = data.reviews.filter((r) => r.productId === product.id);
    let filtered = [...allProductReviews];

    if (/^[1-5]$/.test(ratingFilter)) {
      const targetStar = Number(ratingFilter);
      filtered = filtered.filter((r) => Math.round(r.rating) === targetStar);
    }
    if (withPhotos) {
      filtered = filtered.filter((r) => r.images.length > 0);
    }

    if (sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sortBy === 'helpful') {
      filtered.sort(
        (a, b) =>
          b.helpfulUsers.length - a.helpfulUsers.length ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    } else {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const userReviewRaw = viewerId
      ? allProductReviews.find((r) => r.userId === viewerId) ?? null
      : null;

    res.json({
      reviews: filtered.map((r) => decorateReviewForViewer(r, viewerId)),
      summary: buildProductReviewSummary(product.id),
      userReview: userReviewRaw ? decorateReviewForViewer(userReviewRaw, viewerId) : null,
      storageProvider: isCloudinaryConfigured() ? 'cloudinary' : 'local_uploads',
    });
  });

  app.post('/api/products/:id/reviews', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const product = data.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const user = data.users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.status(401).json({ error: 'Account not found. Please sign in again.' });
      return;
    }

    const duplicate = data.reviews.find(
      (r) => r.productId === product.id && r.userId === user.id,
    );
    if (duplicate) {
      res.status(409).json({
        error: 'You have already reviewed this product. Edit your existing review instead.',
        existingReviewId: duplicate.id,
      });
      return;
    }

    const rating = Number(req.body?.rating);
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
      return;
    }
    if (title.length < 3 || title.length > 120) {
      res.status(400).json({ error: 'Review title must be between 3 and 120 characters.' });
      return;
    }
    if (comment.length < 10 || comment.length > 2000) {
      res.status(400).json({ error: 'Review description must be between 10 and 2,000 characters.' });
      return;
    }

    const imgCheck = sanitizeReviewImagesInput(req.body?.images);
    if (!imgCheck.ok) {
      res.status(400).json({ error: imgCheck.error });
      return;
    }

    // Verified purchase badge ONLY for genuine non-cancelled orders containing this product
    const verifiedPurchase = data.orders.some(
      (o) =>
        o.userId === user.id &&
        o.orderStatus !== 'cancelled' &&
        o.items.some((item) => item.productId === product.id),
    );

    const nowIso = new Date().toISOString();
    const review: ProductReview = {
      id: `rev-${crypto.randomUUID()}`,
      productId: product.id,
      userId: user.id,
      username: user.username || user.name,
      rating,
      title,
      comment,
      images: imgCheck.images,
      helpfulUsers: [],
      helpfulCount: 0,
      verifiedPurchase,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    data.reviews.unshift(review);
    const summary = syncProductCustomerRating(product.id);
    repo.save();

    res.status(201).json({
      review: decorateReviewForViewer(review, user.id),
      summary,
    });
  });

  app.put('/api/reviews/:reviewId', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const review = data.reviews.find((r) => r.id === req.params.reviewId);
    if (!review) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    if (review.userId !== req.auth!.sub) {
      res.status(403).json({ error: 'You can only edit your own reviews.' });
      return;
    }

    const rating = Number(req.body?.rating);
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
      return;
    }
    if (title.length < 3 || title.length > 120) {
      res.status(400).json({ error: 'Review title must be between 3 and 120 characters.' });
      return;
    }
    if (comment.length < 10 || comment.length > 2000) {
      res.status(400).json({ error: 'Review description must be between 10 and 2,000 characters.' });
      return;
    }

    const imgCheck = sanitizeReviewImagesInput(req.body?.images);
    if (!imgCheck.ok) {
      res.status(400).json({ error: imgCheck.error });
      return;
    }

    const previousUrls = review.images.map((i) => i.url);
    review.rating = rating;
    review.title = title;
    review.comment = comment;
    review.images = imgCheck.images;
    review.updatedAt = new Date().toISOString();

    const remainingUrls = new Set(data.reviews.flatMap((r) => r.images.map((i) => i.url)));
    for (const oldUrl of previousUrls) {
      removeLocalReviewImageIfUnused(oldUrl, remainingUrls);
    }

    const summary = syncProductCustomerRating(review.productId);
    repo.save();

    res.json({
      review: decorateReviewForViewer(review, req.auth!.sub),
      summary,
    });
  });

  app.delete('/api/reviews/:reviewId', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const idx = data.reviews.findIndex((r) => r.id === req.params.reviewId);
    if (idx === -1) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    const review = data.reviews[idx];
    if (review.userId !== req.auth!.sub && req.auth!.role !== 'admin') {
      res.status(403).json({ error: 'You can only delete your own reviews.' });
      return;
    }

    const removedUrls = review.images.map((i) => i.url);
    const productId = review.productId;
    data.reviews.splice(idx, 1);

    const remainingUrls = new Set(data.reviews.flatMap((r) => r.images.map((i) => i.url)));
    for (const oldUrl of removedUrls) {
      removeLocalReviewImageIfUnused(oldUrl, remainingUrls);
    }

    const summary = syncProductCustomerRating(productId);
    repo.save();

    res.json({ deleted: true, reviewId: review.id, summary });
  });

  app.post('/api/reviews/:reviewId/helpful', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const review = data.reviews.find((r) => r.id === req.params.reviewId);
    if (!review) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    const userId = req.auth!.sub;
    const existingIdx = review.helpfulUsers.indexOf(userId);
    let hasMarkedHelpful = false;
    if (existingIdx === -1) {
      review.helpfulUsers.push(userId);
      hasMarkedHelpful = true;
    } else {
      review.helpfulUsers.splice(existingIdx, 1);
      hasMarkedHelpful = false;
    }
    review.helpfulCount = review.helpfulUsers.length;
    repo.save();

    res.json({
      reviewId: review.id,
      helpfulCount: review.helpfulCount,
      hasMarkedHelpful,
    });
  });

  app.get('/api/compare/:productId', async (req, res) => {
    const data = repo.getData();
    const product = data.products.find((p) => p.id === req.params.productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const currency = (
      typeof req.query.currency === 'string' ? req.query.currency.toUpperCase() : 'INR'
    ) as CurrencyCode;
    const country = typeof req.query.country === 'string' ? req.query.country.toUpperCase() : 'IN';
    const rates = await getCurrencyRates();
    const listings = data.listings.filter((l) => l.productId === product.id);
    const priceHistory = data.priceHistory.filter((h) => h.productId === product.id);
    const comparison = analyzeProductListings({
      product,
      listings,
      marketplaces: data.marketplaces,
      targetCurrency: currency,
      selectedCountry: country,
      rates,
      priceHistory,
    });
    res.json({ comparison, rates });
  });

  app.post('/api/compare', async (req, res) => {
    const productIds: string[] = Array.isArray(req.body?.productIds)
      ? req.body.productIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];
    const uniqueIds = Array.from(new Set(productIds));
    if (uniqueIds.length < 2 || uniqueIds.length > 4) {
      res.status(400).json({ error: 'Select between 2 and 4 products to compare side by side.' });
      return;
    }
    const currency = (
      typeof req.body?.currency === 'string' ? req.body.currency.toUpperCase() : 'INR'
    ) as CurrencyCode;
    const country = typeof req.body?.country === 'string' ? req.body.country.toUpperCase() : 'IN';
    const data = repo.getData();
    const rates = await getCurrencyRates();

    const analyses = [];
    for (const pid of uniqueIds) {
      const product = data.products.find((p) => p.id === pid);
      if (!product) {
        res.status(404).json({ error: `Product "${pid}" not found.` });
        return;
      }
      const listings = data.listings.filter((l) => l.productId === product.id);
      const priceHistory = data.priceHistory.filter((h) => h.productId === product.id);
      analyses.push(
        analyzeProductListings({
          product,
          listings,
          marketplaces: data.marketplaces,
          targetCurrency: currency,
          selectedCountry: country,
          rates,
          priceHistory,
        }),
      );
    }

    res.json({ comparisons: analyses, rates });
  });

  // ---- 4. SMART SHOPPING CART ----
  function hydrateCart(userId: string) {
    const data = repo.getData();
    const rawItems = data.carts[userId] ?? [];
    const prodMap = new Map(data.products.map((p) => [p.id, p]));
    const listMap = new Map(data.listings.map((l) => [l.id, l]));
    const mpMap = new Map(data.marketplaces.map((m) => [m.id, m]));

    return rawItems
      .map((item) => {
        const product = prodMap.get(item.productId);
        const listing = listMap.get(item.listingId);
        const marketplace = listing ? mpMap.get(listing.marketplaceId) : undefined;
        return { ...item, product, listing, marketplace };
      })
      .filter((item) => Boolean(item.product && item.listing));
  }

  app.get('/api/cart', requireAuth, (req: AuthedRequest, res) => {
    const items = hydrateCart(req.auth!.sub);
    res.json({ items });
  });

  app.post('/api/cart', requireAuth, (req: AuthedRequest, res) => {
    const productId = typeof req.body?.productId === 'string' ? req.body.productId : '';
    let listingId = typeof req.body?.listingId === 'string' ? req.body.listingId : '';
    const quantity = Math.max(1, Math.min(20, Number(req.body?.quantity) || 1));
    const selectedVariant = typeof req.body?.selectedVariant === 'string'
      ? req.body.selectedVariant.trim()
      : '';

    const data = repo.getData();
    const product = data.products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    let listing = listingId
      ? data.listings.find((l) => l.id === listingId && l.productId === productId)
      : data.listings.find((l) => l.productId === productId && l.availability !== 'out_of_stock') ??
        data.listings.find((l) => l.productId === productId);
    if (!listing) {
      res.status(404).json({ error: 'No verified listing found for this product.' });
      return;
    }
    listingId = listing.id;

    const cart = data.carts[req.auth!.sub] ?? [];
    const existing = cart.find(
      (c) => c.productId === productId && c.listingId === listingId,
    );
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + quantity);
      existing.selected = true;
      if (selectedVariant) existing.selectedVariant = selectedVariant;
    } else {
      cart.push({
        id: `ci_${crypto.randomUUID()}`,
        productId,
        listingId,
        quantity,
        selectedVariant: selectedVariant || listing.variantLabel,
        selected: true,
        addedAt: new Date().toISOString(),
      });
    }
    data.carts[req.auth!.sub] = cart;
    repo.save();
    res.status(201).json({ items: hydrateCart(req.auth!.sub) });
  });

  // Merge guest cart items seamlessly into authenticated user's persisted cart after login/register
  app.post('/api/cart/merge', requireAuth, (req: AuthedRequest, res) => {
    const incoming = Array.isArray(req.body?.items) ? req.body.items : [];
    const data = repo.getData();
    const cart = data.carts[req.auth!.sub] ?? [];

    for (const raw of incoming.slice(0, 30)) {
      if (!raw || typeof raw !== 'object') continue;
      const productId = typeof raw.productId === 'string' ? raw.productId : '';
      const rawListingId = typeof raw.listingId === 'string' ? raw.listingId : '';
      const qty = Math.max(1, Math.min(20, Number(raw.quantity) || 1));
      const product = data.products.find((p) => p.id === productId);
      if (!product) continue;
      const listing = rawListingId
        ? data.listings.find((l) => l.id === rawListingId && l.productId === productId)
        : data.listings.find((l) => l.productId === productId && l.availability !== 'out_of_stock') ??
          data.listings.find((l) => l.productId === productId);
      if (!listing) continue;
      const variant = typeof raw.selectedVariant === 'string' && raw.selectedVariant.trim()
        ? raw.selectedVariant.trim()
        : listing.variantLabel;
      const existing = cart.find((c) => c.productId === productId && c.listingId === listing.id);
      if (existing) {
        existing.quantity = Math.min(20, existing.quantity + qty);
        existing.selected = true;
      } else {
        cart.push({
          id: `ci_${crypto.randomUUID()}`,
          productId,
          listingId: listing.id,
          quantity: qty,
          selectedVariant: variant,
          selected: true,
          addedAt: new Date().toISOString(),
        });
      }
    }

    data.carts[req.auth!.sub] = cart;
    repo.save();
    res.json({ items: hydrateCart(req.auth!.sub) });
  });

  app.put('/api/cart/:itemId', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const cart = data.carts[req.auth!.sub] ?? [];
    const item = cart.find((c) => c.id === req.params.itemId);
    if (!item) {
      res.status(404).json({ error: 'Cart item not found.' });
      return;
    }
    if (req.body?.quantity !== undefined) {
      const q = Number(req.body.quantity);
      if (!Number.isInteger(q) || q < 1 || q > 20) {
        res.status(400).json({ error: 'Quantity must be between 1 and 20.' });
        return;
      }
      item.quantity = q;
    }
    if (typeof req.body?.selected === 'boolean') {
      item.selected = req.body.selected;
    }
    if (typeof req.body?.selectedVariant === 'string' && req.body.selectedVariant.trim()) {
      item.selectedVariant = req.body.selectedVariant.trim();
    }
    if (typeof req.body?.listingId === 'string') {
      const nextListing = data.listings.find(
        (l) => l.id === req.body.listingId && l.productId === item.productId,
      );
      if (nextListing) item.listingId = nextListing.id;
    }
    repo.save();
    res.json({ items: hydrateCart(req.auth!.sub) });
  });

  app.delete('/api/cart/:itemId', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const cart = data.carts[req.auth!.sub] ?? [];
    data.carts[req.auth!.sub] = cart.filter((c) => c.id !== req.params.itemId);
    repo.save();
    res.json({ items: hydrateCart(req.auth!.sub) });
  });

  // ---- 5. WISHLIST ----
  app.get('/api/wishlist', requireAuth, async (req: AuthedRequest, res) => {
    const data = repo.getData();
    const ids = data.wishlists[req.auth!.sub] ?? [];
    const summaries = await summarizeCatalogProducts();
    const products = ids
      .map((id) => summaries.find((p) => p.id === id))
      .filter((p): p is CatalogProductSummary => Boolean(p));
    res.json({ productIds: products.map((p) => p.id), products });
  });

  app.post('/api/wishlist', requireAuth, (req: AuthedRequest, res) => {
    const productId = typeof req.body?.productId === 'string' ? req.body.productId : '';
    const data = repo.getData();
    if (!data.products.some((p) => p.id === productId)) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const list = data.wishlists[req.auth!.sub] ?? [];
    if (!list.includes(productId)) {
      list.push(productId);
      data.wishlists[req.auth!.sub] = list;
      repo.save();
    }
    res.status(201).json({ productIds: list });
  });

  app.delete('/api/wishlist/:productId', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const list = data.wishlists[req.auth!.sub] ?? [];
    data.wishlists[req.auth!.sub] = list.filter((id) => id !== req.params.productId);
    repo.save();
    res.json({ productIds: data.wishlists[req.auth!.sub] });
  });

  // ---- 6. COUPONS ----
  app.get('/api/coupons', (req, res) => {
    const data = repo.getData();
    const mpMap = new Map(data.marketplaces.map((m) => [m.id, m]));
    const now = Date.now();
    const enriched = data.coupons.map((c) => ({
      ...c,
      marketplaceName: mpMap.get(c.marketplaceId)?.name ?? c.marketplaceName ?? c.marketplaceId,
      expired: new Date(c.expiryDate).getTime() < now,
    }));

    const marketplaceId = typeof req.query.marketplaceId === 'string' ? req.query.marketplaceId : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';

    const filtered = enriched.filter((c) => {
      if (marketplaceId && c.marketplaceId !== marketplaceId) return false;
      if (category && category !== 'All' && !c.applicableCategories.includes(category)) return false;
      return true;
    });

    res.json({
      activeCoupons: filtered.filter((c) => !c.expired),
      expiredCoupons: filtered.filter((c) => c.expired),
    });
  });

  app.get('/api/coupons/marketplace/:id', (req, res) => {
    const data = repo.getData();
    const now = Date.now();
    const list = data.coupons.filter((c) => c.marketplaceId === req.params.id);
    res.json({
      activeCoupons: list.filter((c) => new Date(c.expiryDate).getTime() >= now),
      expiredCoupons: list.filter((c) => new Date(c.expiryDate).getTime() < now),
    });
  });

  app.post('/api/coupons/validate', (req, res) => {
    const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    const subtotal = Number(req.body?.subtotal);
    const marketplaceId = typeof req.body?.marketplaceId === 'string' ? req.body.marketplaceId : '';

    if (!code) {
      res.status(400).json({ error: 'Enter a coupon code to validate.' });
      return;
    }
    if (!Number.isFinite(subtotal) || subtotal < 0) {
      res.status(400).json({ error: 'Valid cart subtotal is required.' });
      return;
    }
    const coupon = repo.getData().coupons.find((c) => c.code.toUpperCase() === code);
    if (!coupon) {
      res.status(404).json({ valid: false, error: `Coupon code "${code}" was not found.` });
      return;
    }
    if (marketplaceId && coupon.marketplaceId !== marketplaceId) {
      res.status(400).json({
        valid: false,
        error: `Coupon ${coupon.code} applies only to ${coupon.marketplaceName ?? coupon.marketplaceId}.`,
      });
      return;
    }
    const result = validateCouponForSubtotal(coupon, subtotal);
    res.json({ ...result, coupon });
  });

  // ---- 7. PRICE TRACKING ----
  async function hydrateTrackers(userId: string) {
    const data = repo.getData();
    const rates = await getCurrencyRates();
    const prodMap = new Map(data.products.map((p) => [p.id, p]));
    const mpMap = new Map(data.marketplaces.map((m) => [m.id, m]));

    return data.priceTrackers
      .filter((t) => t.userId === userId)
      .map((tracker) => {
        const product = prodMap.get(tracker.productId);
        const listings = data.listings.filter(
          (l) => l.productId === tracker.productId && l.availability !== 'out_of_stock',
        );
        let bestPrice = Infinity;
        let bestListing: ProductListing | null = null;
        for (const l of listings) {
          const converted = convertAmount(l.price + l.shippingCost, l.currency, tracker.currency, rates.rates);
          if (converted < bestPrice) {
            bestPrice = converted;
            bestListing = l;
          }
        }
        const currentBestPrice = Number.isFinite(bestPrice) ? bestPrice : undefined;
        const triggered = currentBestPrice !== undefined && currentBestPrice <= tracker.targetPrice;
        return {
          ...tracker,
          product,
          currentBestPrice,
          bestMarketplaceName: bestListing
            ? mpMap.get(bestListing.marketplaceId)?.name ?? bestListing.marketplaceId
            : undefined,
          bestProductUrl: bestListing?.productUrl,
          triggered,
        };
      });
  }

  app.get('/api/price-tracking', requireAuth, async (req: AuthedRequest, res) => {
    const trackers = await hydrateTrackers(req.auth!.sub);
    res.json({ trackers });
  });

  app.post('/api/price-tracking', requireAuth, async (req: AuthedRequest, res) => {
    const productId = typeof req.body?.productId === 'string' ? req.body.productId : '';
    const targetPrice = Number(req.body?.targetPrice);
    const currency = (
      typeof req.body?.currency === 'string' ? req.body.currency.toUpperCase() : 'INR'
    ) as CurrencyCode;

    if (!productId || !Number.isFinite(targetPrice) || targetPrice <= 0) {
      res.status(400).json({ error: 'Valid productId and positive targetPrice are required.' });
      return;
    }
    const data = repo.getData();
    const product = data.products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const existing = data.priceTrackers.find(
      (t) => t.userId === req.auth!.sub && t.productId === productId,
    );
    if (existing) {
      existing.targetPrice = Math.round(targetPrice * 100) / 100;
      existing.currency = currency;
      existing.active = true;
    } else {
      data.priceTrackers.push({
        id: `trk_${crypto.randomUUID()}`,
        userId: req.auth!.sub,
        productId,
        targetPrice: Math.round(targetPrice * 100) / 100,
        currency,
        active: true,
        triggered: false,
        createdAt: new Date().toISOString(),
      });
    }
    repo.save();
    const trackers = await hydrateTrackers(req.auth!.sub);
    res.status(201).json({ trackers });
  });

  app.delete('/api/price-tracking/:id', requireAuth, async (req: AuthedRequest, res) => {
    const data = repo.getData();
    const idx = data.priceTrackers.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Price alert not found.' });
      return;
    }
    if (data.priceTrackers[idx].userId !== req.auth!.sub && req.auth!.role !== 'admin') {
      res.status(403).json({ error: 'Cannot delete another user’s price alert.' });
      return;
    }
    data.priceTrackers.splice(idx, 1);
    repo.save();
    const trackers = await hydrateTrackers(req.auth!.sub);
    res.json({ ok: true, trackers });
  });

  // ---- 8. PAYMENTS, 5-STAGE CHECKOUT, ORDERS & PACKAGE TRACKING ----
  app.get('/api/payments/config', (_req, res) => {
    res.json(getPaymentGatewayStatus());
  });

  app.get('/api/payments', requireAuth, (req: AuthedRequest, res) => {
    const payments = repo.getData().payments.filter((p) => p.userId === req.auth!.sub);
    res.json({ payments });
  });

  app.post('/api/payments/cod-check', requireAuth, async (req: AuthedRequest, res) => {
    const selectedItemIds: string[] = Array.isArray(req.body?.selectedItemIds)
      ? req.body.selectedItemIds.filter((x: unknown): x is string => typeof x === 'string')
      : [];
    const country = typeof req.body?.country === 'string' && req.body.country.trim()
      ? req.body.country.trim().toUpperCase()
      : 'IN';
    const postalCode = typeof req.body?.postalCode === 'string' ? req.body.postalCode.trim() : '';

    const hydrated = hydrateCart(req.auth!.sub);
    const items = selectedItemIds.length > 0
      ? hydrated.filter((i) => selectedItemIds.includes(i.id))
      : hydrated.filter((i) => i.selected !== false);
    if (items.length === 0) {
      res.status(400).json({ error: 'No items selected for checkout.' });
      return;
    }
    const rates = await getCurrencyRates();
    const subtotalInr = items.reduce(
      (sum, i) => sum + convertAmount(i.listing!.price * i.quantity, i.listing!.currency, 'INR', rates.rates),
      0,
    );
    const result = evaluateCodEligibility({
      listings: items.map((i) => i.listing!),
      subtotalInr,
      country,
      postalCode,
    });
    res.json(result);
  });

  app.get('/api/orders', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const orders = data.orders.filter((o) => o.userId === req.auth!.sub);
    res.json({ orders });
  });

  app.get('/api/orders/:id', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const order = data.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.userId !== req.auth!.sub && req.auth!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const events = data.trackingEvents.filter((e) => e.orderId === order.id);
    const payment = data.payments.find((p) => p.orderId === order.id) ?? null;
    res.json({ order, events, payment });
  });

  // 5-Stage Checkout Endpoint: supports UPI, Card (Razorpay gateway when configured or official marketplace handoff), and COD
  app.post('/api/orders/checkout', requireAuth, async (req: AuthedRequest, res) => {
    const data = repo.getData();
    const userId = req.auth!.sub;

    const idempotencyKey = typeof req.body?.idempotencyKey === 'string'
      ? req.body.idempotencyKey.trim().slice(0, 80)
      : '';
    if (idempotencyKey) {
      const existingOrder = data.orders.find(
        (o) => o.userId === userId && o.idempotencyKey === idempotencyKey,
      );
      if (existingOrder) {
        const existingPayment = data.payments.find((p) => p.orderId === existingOrder.id) ?? null;
        res.status(200).json({
          order: existingOrder,
          payment: existingPayment,
          deduplicated: true,
          externalCheckoutUrls: existingOrder.items.map((i) => ({
            productName: i.productName,
            url: i.officialUrl,
          })),
          disclaimer:
            existingOrder.paymentMethod === 'cod'
              ? 'Order already confirmed with Cash on Delivery (duplicate submission prevented).'
              : 'Existing order returned safely (duplicate submission prevented).',
        });
        return;
      }
    }

    const marketplaceId = typeof req.body?.marketplaceId === 'string' ? req.body.marketplaceId : '';
    const externalOrderReference = typeof req.body?.externalOrderReference === 'string'
      ? req.body.externalOrderReference.trim()
      : '';
    const couponCode = typeof req.body?.couponCode === 'string'
      ? req.body.couponCode.trim().toUpperCase()
      : '';
    const selectedItemIds: string[] = Array.isArray(req.body?.selectedItemIds)
      ? req.body.selectedItemIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];

    const rawMethod = typeof req.body?.paymentMethod === 'string'
      ? req.body.paymentMethod.trim().toLowerCase()
      : '';
    if (rawMethod !== 'upi' && rawMethod !== 'card' && rawMethod !== 'cod') {
      res.status(400).json({
        error: 'Please select a valid payment method: UPI, Debit/Credit Card, or Cash on Delivery (COD).',
      });
      return;
    }
    const paymentMethod: PaymentMethodType = rawMethod;
    const upiApp = (
      typeof req.body?.upiApp === 'string' && ['gpay', 'phonepe', 'paytm', 'other_upi'].includes(req.body.upiApp)
        ? req.body.upiApp
        : paymentMethod === 'upi'
          ? 'gpay'
          : undefined
    ) as UpiAppType | undefined;
    const cardNetwork = (
      typeof req.body?.cardNetwork === 'string' && ['visa', 'mastercard', 'rupay', 'other_card'].includes(req.body.cardNetwork)
        ? req.body.cardNetwork
        : paymentMethod === 'card'
          ? 'visa'
          : undefined
    ) as CardNetworkType | undefined;

    // Resolve delivery address either by saved addressId or inline validated payload
    let deliveryAddress: OrderRecord['deliveryAddress'] | null = null;
    const addressId = typeof req.body?.addressId === 'string' ? req.body.addressId.trim() : '';
    if (addressId) {
      const saved = data.addresses.find((a) => a.id === addressId && a.userId === userId);
      if (!saved) {
        res.status(404).json({ error: 'Selected saved delivery address was not found.' });
        return;
      }
      deliveryAddress = {
        fullName: saved.fullName,
        phone: saved.phone,
        line1: saved.street,
        city: saved.city,
        state: saved.state,
        postalCode: saved.postalCode,
        country: saved.country,
        addressType: saved.addressType,
      };
    } else {
      const addr = (req.body?.deliveryAddress ?? {}) as Record<string, unknown>;
      const fullName = typeof addr.fullName === 'string' ? addr.fullName.trim() : '';
      const phone = typeof addr.phone === 'string' ? addr.phone.trim() : '';
      const line1 = typeof addr.line1 === 'string'
        ? addr.line1.trim()
        : typeof addr.street === 'string'
          ? addr.street.trim()
          : '';
      const city = typeof addr.city === 'string' ? addr.city.trim() : '';
      const state = typeof addr.state === 'string' ? addr.state.trim() : '';
      const postalCode = typeof addr.postalCode === 'string' ? addr.postalCode.trim() : '';
      const country = typeof addr.country === 'string' && addr.country.trim()
        ? addr.country.trim().toUpperCase()
        : 'IN';
      const addressType: AddressType =
        addr.addressType === 'Work' || addr.addressType === 'Other' ? addr.addressType : 'Home';
      if (!fullName || !phone || !line1 || !city || !postalCode) {
        res.status(400).json({
          error: 'Please complete delivery name, phone, street address, city, and PIN/postal code.',
        });
        return;
      }
      deliveryAddress = { fullName, phone, line1, city, state: state || 'India', postalCode, country, addressType };
    }

    const hydrated = hydrateCart(userId);
    let selectedItems = hydrated;
    if (selectedItemIds.length > 0) {
      selectedItems = hydrated.filter((i) => selectedItemIds.includes(i.id));
    } else if (marketplaceId) {
      selectedItems = hydrated.filter((i) => i.listing?.marketplaceId === marketplaceId);
    } else {
      const checked = hydrated.filter((i) => i.selected !== false);
      selectedItems = checked.length > 0 ? checked : hydrated;
    }

    if (selectedItems.length === 0) {
      res.status(400).json({ error: 'Your cart has no selected items ready for checkout.' });
      return;
    }

    const rates = await getCurrencyRates();
    const firstListing = selectedItems[0].listing!;
    const mp = data.marketplaces.find((m) => m.id === firstListing.marketplaceId);
    const currency = firstListing.currency;

    let subtotal = 0;
    let shippingCost = 0;
    let taxAmount = 0;
    let subtotalInr = 0;
    for (const item of selectedItems) {
      const lineSubtotal = item.listing!.price * item.quantity;
      subtotal += lineSubtotal;
      shippingCost += item.listing!.shippingCost;
      taxAmount += item.listing!.taxAmount ?? 0;
      subtotalInr += convertAmount(lineSubtotal, item.listing!.currency, 'INR', rates.rates);
    }

    let couponDiscount = 0;
    let appliedCouponCode: string | undefined;
    if (couponCode) {
      const coupon = data.coupons.find((c) => c.code.toUpperCase() === couponCode);
      if (coupon) {
        const check = validateCouponForSubtotal(coupon, subtotal);
        if (check.valid) {
          couponDiscount = check.discountAmount;
          appliedCouponCode = coupon.code;
        }
      }
    }

    let codFee = 0;
    if (paymentMethod === 'cod') {
      const codCheck = evaluateCodEligibility({
        listings: selectedItems.map((i) => i.listing!),
        subtotalInr,
        country: deliveryAddress.country,
        postalCode: deliveryAddress.postalCode,
      });
      if (!codCheck.eligible) {
        res.status(400).json({ error: codCheck.reason, codEligible: false });
        return;
      }
      codFee = codCheck.codFee;
    }

    const totalAmount = Math.max(
      0,
      Math.round((subtotal + shippingCost + codFee + taxAmount - couponDiscount) * 100) / 100,
    );
    const orderId = `ORD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const paymentId = `PAY-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const hasExternalRef = externalOrderReference.length >= 4;
    const nowIso = new Date().toISOString();

    let checkoutMode: OrderRecord['checkoutMode'] = 'external_marketplace_redirect';
    let paymentStatus: OrderRecord['paymentStatus'] = 'handled_by_marketplace';
    let orderStatus: OrderStatus = 'redirected_to_marketplace';
    let paymentProvider: PaymentRecord['provider'] = 'external_marketplace';
    let paymentRecordStatus: PaymentRecord['status'] = 'external_marketplace_checkout';
    let gatewayOrderId: string | undefined;
    let gatewayCheckout: {
      provider: 'razorpay';
      keyId: string;
      gatewayOrderId: string;
      amountMinor: number;
      currency: CurrencyCode;
      method: PaymentMethodType;
    } | null = null;
    let disclaimer = '';

    if (paymentMethod === 'cod') {
      checkoutMode = 'cod_confirmed';
      paymentStatus = 'pending_collection';
      orderStatus = 'order_confirmed';
      paymentProvider = 'cod';
      paymentRecordStatus = 'pending_collection';
      disclaimer =
        'Cash on Delivery order confirmed. Please keep the exact payable amount ready when the courier arrives.';
    } else {
      const gwStatus = getPaymentGatewayStatus();
      if (gwStatus.razorpayConfigured) {
        try {
          const rzOrder = await createRazorpayOrder({
            amount: totalAmount,
            currency,
            receipt: orderId,
            notes: { orderId, userId, paymentMethod },
          });
          checkoutMode = 'gateway_checkout';
          paymentStatus = 'pending_gateway_confirmation';
          orderStatus = 'pending_payment';
          paymentProvider = 'razorpay';
          paymentRecordStatus = 'pending_gateway_confirmation';
          gatewayOrderId = rzOrder.gatewayOrderId;
          gatewayCheckout = {
            provider: 'razorpay',
            keyId: rzOrder.keyId,
            gatewayOrderId: rzOrder.gatewayOrderId,
            amountMinor: rzOrder.amountMinor,
            currency: rzOrder.currency,
            method: paymentMethod,
          };
          disclaimer =
            'Complete payment securely in the hosted Razorpay checkout modal. Your order is confirmed only after cryptographic server-side signature verification.';
        } catch (err) {
          res.status(502).json({
            error: err instanceof Error ? err.message : 'Unable to initialize Razorpay payment session.',
          });
          return;
        }
      } else {
        checkoutMode = 'external_marketplace_redirect';
        paymentStatus = hasExternalRef ? 'pending_external_confirmation' : 'handled_by_marketplace';
        orderStatus = hasExternalRef ? 'order_placed' : 'redirected_to_marketplace';
        paymentProvider = 'external_marketplace';
        paymentRecordStatus = 'external_marketplace_checkout';
        disclaimer =
          `Online payment gateway credentials are not configured on this server, so your ${paymentMethod === 'upi' ? 'UPI' : 'Card'} payment is NOT marked paid here. Complete payment directly on the official ${mp?.name ?? firstListing.marketplaceId} checkout link below, or place an eligible Cash on Delivery order.`;
      }
    }

    const distinctMps = Array.from(new Set(selectedItems.map((i) => i.listing!.marketplaceId)));
    const marketplaceLabel = distinctMps.length > 1
      ? `${mp?.name ?? firstListing.marketplaceId} (+${distinctMps.length - 1} more)`
      : (mp?.name ?? firstListing.marketplaceId);

    const order: OrderRecord = {
      id: orderId,
      userId,
      marketplaceId: firstListing.marketplaceId,
      marketplaceName: marketplaceLabel,
      orderReference: hasExternalRef
        ? externalOrderReference
        : paymentMethod === 'cod'
          ? `COD-${orderId.slice(-6)}`
          : gatewayOrderId ?? `EXT-${orderId.slice(-6)}`,
      idempotencyKey: idempotencyKey || undefined,
      items: selectedItems.map((i) => ({
        productId: i.productId,
        productName: i.product!.name,
        brand: i.product!.brand,
        seller: i.listing!.seller,
        imageUrl: i.listing!.imageUrl || i.product!.images[0] || '',
        variant: i.selectedVariant,
        quantity: i.quantity,
        unitPrice: i.listing!.price,
        currency: i.listing!.currency,
        officialUrl: i.listing!.productUrl,
      })),
      subtotal,
      shippingCost,
      codFee,
      taxAmount,
      couponDiscount,
      couponCode: appliedCouponCode,
      totalAmount,
      currency,
      checkoutMode,
      paymentMethod,
      paymentId,
      upiApp,
      cardNetwork,
      paymentStatus,
      orderStatus,
      trackingNumber: '',
      courier: '',
      deliveryAddress,
      estimatedDelivery: firstListing.deliveryLabel,
      createdAt: nowIso,
    };

    const paymentRecord: PaymentRecord = {
      id: paymentId,
      userId,
      orderId,
      provider: paymentProvider,
      paymentReference: gatewayOrderId ?? order.orderReference,
      gatewayOrderId,
      method: paymentMethod,
      upiApp,
      cardNetwork,
      amount: totalAmount,
      currency,
      status: paymentRecordStatus,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    data.orders.unshift(order);
    data.payments.unshift(paymentRecord);
    data.trackingEvents.push({
      id: `evt_${crypto.randomUUID()}`,
      orderId: order.id,
      status: order.orderStatus,
      location: deliveryAddress.city,
      description:
        paymentMethod === 'cod'
          ? `Order ${order.id} confirmed with Cash on Delivery (${formatMoney(totalAmount, currency)} payable on delivery).`
          : gatewayCheckout
            ? `Razorpay ${paymentMethod.toUpperCase()} payment session created (${gatewayOrderId}). Awaiting verified gateway confirmation.`
            : `Checkout handoff prepared for ${marketplaceLabel} (${paymentMethod.toUpperCase()}). Complete payment on the official store website.`,
      eventDate: nowIso,
      source: paymentMethod === 'cod' || gatewayCheckout ? 'system_checkout' : 'manual_customer_entry',
    });

    // Clear only the checked-out items from cart
    const checkedOutIds = new Set(selectedItems.map((i) => i.id));
    data.carts[userId] = (data.carts[userId] ?? []).filter((c) => !checkedOutIds.has(c.id));

    addNotification(
      userId,
      paymentMethod === 'cod'
        ? `Order ${order.id} confirmed (COD)`
        : `Order ${order.id} created (${marketplaceLabel})`,
      disclaimer,
      'order',
      `/orders/${order.id}/confirmation`,
    );
    repo.save();

    res.status(201).json({
      order,
      payment: paymentRecord,
      gatewayCheckout,
      externalCheckoutUrls: order.items.map((i) => ({
        productName: i.productName,
        url: i.officialUrl,
      })),
      disclaimer,
    });
  });

  // Cryptographic server-side Razorpay payment verification (NEVER trusts unverified client claim!)
  app.post('/api/payments/verify', requireAuth, (req: AuthedRequest, res) => {
    const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : '';
    const razorpayOrderId = typeof req.body?.razorpayOrderId === 'string' ? req.body.razorpayOrderId.trim() : '';
    const razorpayPaymentId = typeof req.body?.razorpayPaymentId === 'string' ? req.body.razorpayPaymentId.trim() : '';
    const razorpaySignature = typeof req.body?.razorpaySignature === 'string' ? req.body.razorpaySignature.trim() : '';

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({ error: 'Missing required payment verification fields.' });
      return;
    }

    const data = repo.getData();
    const order = data.orders.find((o) => o.id === orderId && o.userId === req.auth!.sub);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const payment = data.payments.find((p) => p.orderId === order.id);
    if (!payment) {
      res.status(404).json({ error: 'Payment record not found.' });
      return;
    }

    const valid = verifyRazorpayPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      keySecretOverride: options.razorpaySecretOverride,
    });
    if (!valid) {
      payment.status = 'failed';
      payment.updatedAt = new Date().toISOString();
      order.paymentStatus = 'failed';
      repo.save();
      res.status(400).json({ error: 'Payment signature verification failed. Order has NOT been marked paid.' });
      return;
    }

    const nowIso = new Date().toISOString();
    payment.status = 'paid';
    payment.paymentReference = razorpayPaymentId;
    payment.gatewayOrderId = razorpayOrderId;
    payment.updatedAt = nowIso;
    order.paymentStatus = 'paid';
    order.orderStatus = 'order_confirmed';
    order.orderReference = razorpayPaymentId;

    data.trackingEvents.push({
      id: `evt_${crypto.randomUUID()}`,
      orderId: order.id,
      status: 'order_confirmed',
      location: order.deliveryAddress.city,
      description: `Payment verified via Razorpay HMAC-SHA256 (${razorpayPaymentId}). Order confirmed.`,
      eventDate: nowIso,
      source: 'system_checkout',
    });
    addNotification(
      order.userId,
      `Payment confirmed for ${order.id}`,
      `Verified payment reference ${razorpayPaymentId}. Your order is confirmed.`,
      'order',
      `/orders/${order.id}/confirmation`,
    );
    repo.save();

    res.json({ verified: true, order, payment });
  });

  // Razorpay Webhook verification endpoint
  app.post('/api/payments/webhook', (req, res) => {
    const signature = typeof req.headers['x-razorpay-signature'] === 'string'
      ? req.headers['x-razorpay-signature']
      : '';
    const rawBody = JSON.stringify(req.body ?? {});
    const valid = verifyRazorpayWebhookSignature({
      rawBody,
      signature,
      webhookSecretOverride: options.razorpayWebhookSecretOverride,
    });
    if (!valid) {
      res.status(400).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const eventType = typeof req.body?.event === 'string' ? req.body.event : '';
    const entity = req.body?.payload?.payment?.entity as { order_id?: string; id?: string } | undefined;
    if (entity?.order_id) {
      const data = repo.getData();
      const payment = data.payments.find((p) => p.gatewayOrderId === entity.order_id);
      if (payment) {
        const order = data.orders.find((o) => o.id === payment.orderId);
        if (eventType === 'payment.captured') {
          payment.status = 'paid';
          if (entity.id) payment.paymentReference = entity.id;
          if (order) {
            order.paymentStatus = 'paid';
            order.orderStatus = 'order_confirmed';
          }
        } else if (eventType === 'payment.failed') {
          payment.status = 'failed';
          if (order) order.paymentStatus = 'failed';
        }
        payment.updatedAt = new Date().toISOString();
        repo.save();
      }
    }
    res.json({ received: true });
  });

  app.post('/api/orders/:id/cancel', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const order = data.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.userId !== req.auth!.sub && req.auth!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const cancellable: OrderStatus[] = [
      'redirected_to_marketplace',
      'pending_payment',
      'order_placed',
      'order_confirmed',
      'processing',
      'packed',
    ];
    if (!cancellable.includes(order.orderStatus)) {
      res.status(400).json({
        error: `Orders in "${order.orderStatus.replace(/_/g, ' ')}" status cannot be cancelled.`,
      });
      return;
    }
    const reason = typeof req.body?.reason === 'string' && req.body.reason.trim()
      ? req.body.reason.trim().slice(0, 200)
      : 'Cancelled by customer';
    order.orderStatus = 'cancelled';
    order.cancelReason = reason;

    const payment = data.payments.find((p) => p.orderId === order.id);
    if (payment && payment.status === 'paid') {
      payment.status = 'refunded';
      payment.updatedAt = new Date().toISOString();
      order.paymentStatus = 'refunded';
    }

    const nowIso = new Date().toISOString();
    data.trackingEvents.push({
      id: `evt_${crypto.randomUUID()}`,
      orderId: order.id,
      status: 'cancelled',
      location: order.deliveryAddress.city,
      description: `Order cancelled: ${reason}.`,
      eventDate: nowIso,
      source: 'manual_customer_entry',
    });
    addNotification(
      order.userId,
      `Order ${order.id} cancelled`,
      `Your cancellation request ("${reason}") has been recorded.`,
      'order',
      '/orders',
    );
    repo.save();
    res.json({ order, events: data.trackingEvents.filter((e) => e.orderId === order.id) });
  });

  app.post('/api/orders/:id/return', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const order = data.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.userId !== req.auth!.sub && req.auth!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    if (order.orderStatus !== 'delivered') {
      res.status(400).json({ error: 'Return requests can only be submitted for delivered orders.' });
      return;
    }
    const reason = typeof req.body?.reason === 'string' && req.body.reason.trim()
      ? req.body.reason.trim().slice(0, 200)
      : 'Return requested by customer';
    order.orderStatus = 'return_requested';
    order.returnReason = reason;
    data.trackingEvents.push({
      id: `evt_${crypto.randomUUID()}`,
      orderId: order.id,
      status: 'return_requested',
      location: order.deliveryAddress.city,
      description: `Return request recorded: ${reason}.`,
      eventDate: new Date().toISOString(),
      source: 'manual_customer_entry',
    });
    repo.save();
    res.json({ order, events: data.trackingEvents.filter((e) => e.orderId === order.id) });
  });

  app.get('/api/orders/:id/tracking', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const order = data.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.userId !== req.auth!.sub && req.auth!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const events = data.trackingEvents.filter((e) => e.orderId === order.id);
    res.json({ order, events });
  });

  app.post('/api/orders/:id/tracking', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const order = data.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.userId !== req.auth!.sub && req.auth!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }

    const trackingNumber = typeof req.body?.trackingNumber === 'string'
      ? req.body.trackingNumber.trim()
      : order.trackingNumber;
    const courier = typeof req.body?.courier === 'string'
      ? req.body.courier.trim()
      : order.courier;
    const status = (typeof req.body?.status === 'string' ? req.body.status : order.orderStatus) as OrderStatus;
    const location = typeof req.body?.location === 'string' ? req.body.location.trim() : order.deliveryAddress.city;
    const note = typeof req.body?.description === 'string' && req.body.description.trim()
      ? req.body.description.trim()
      : `Manual tracking update recorded (${status.replace(/_/g, ' ')}).`;

    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (courier) order.courier = courier;
    if (order.trackingNumber && order.courier) {
      order.courierTrackingUrl = buildOfficialCourierUrl(order.courier, order.trackingNumber);
    }
    order.orderStatus = status;

    const event: TrackingEvent = {
      id: `evt_${crypto.randomUUID()}`,
      orderId: order.id,
      status,
      location,
      description: note,
      eventDate: new Date().toISOString(),
      source: 'manual_customer_entry',
    };
    data.trackingEvents.push(event);
    repo.save();

    res.status(201).json({
      order,
      events: data.trackingEvents.filter((e) => e.orderId === order.id),
    });
  });

  // ---- 9. GEMINI AI SHOPPING & HELP ASSISTANT ----
  async function retrieveRelevantCatalogForAi(
    query: string,
    currency: CurrencyCode,
    opts?: { budget?: number; category?: string; productIds?: string[] },
  ): Promise<{ context: string; selected: CatalogProductSummary[] }> {
    const data = repo.getData();
    const rates = await getCurrencyRates();
    const mpMap = new Map(data.marketplaces.map((m) => [m.id, m]));
    const summaries = await summarizeCatalogProducts();
    const listingsByProduct = new Map<string, ProductListing[]>();
    for (const l of data.listings) {
      let arr = listingsByProduct.get(l.productId);
      if (!arr) {
        arr = [];
        listingsByProduct.set(l.productId, arr);
      }
      arr.push(l);
    }

    let chosen: CatalogProductSummary[] = [];

    if (opts?.productIds && opts.productIds.length > 0) {
      const idSet = new Set(opts.productIds);
      chosen = summaries.filter((p) => idSet.has(p.id));
    } else {
      const qLower = query.toLowerCase();
      // Extract budget ceiling from explicit opt or natural language ("under 20000", "below ₹1,500", "under $300")
      let budgetInr: number | null = null;
      if (opts?.budget && Number.isFinite(opts.budget) && opts.budget > 0) {
        budgetInr = convertAmount(opts.budget, currency, 'INR', rates.rates);
      } else {
        const budgetMatch = qLower.match(/(?:under|below|within|less than|max|budget(?:\s+of)?)\s*(?:₹|rs\.?|inr|\$|usd|€|eur|£|gbp)?\s*([\d,]+(?:\.\d+)?)\s*(k)?/i);
        if (budgetMatch) {
          let rawNum = Number(budgetMatch[1].replace(/,/g, ''));
          if (budgetMatch[2]?.toLowerCase() === 'k') rawNum *= 1000;
          if (Number.isFinite(rawNum) && rawNum > 0) {
            const isUsd = /\$|usd/.test(budgetMatch[0]);
            budgetInr = isUsd ? convertAmount(rawNum, 'USD', 'INR', rates.rates) : rawNum;
          }
        }
      }

      const stopWords = new Set([
        'the', 'for', 'and', 'with', 'best', 'good', 'top', 'find', 'show', 'under', 'below',
        'within', 'less', 'than', 'budget', 'suggest', 'recommend', 'me', 'some', 'please',
        'want', 'buy', 'looking', 'compare', 'vs', 'or', 'in', 'of', 'a', 'an', 'to', 'is',
        'are', 'from', 'around', 'about', 'inr', 'rs', 'usd',
      ]);
      const tokens = qLower
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 2 && !stopWords.has(t) && !/^\d+$/.test(t));

      const catFilter = opts?.category && opts.category !== 'All' ? opts.category.toLowerCase() : '';

      const scored: Array<{ p: CatalogProductSummary; score: number }> = [];
      for (const p of summaries) {
        if (catFilter && p.category.toLowerCase() !== catFilter) continue;
        if (budgetInr !== null && p.lowestPriceInr > budgetInr * 1.1) continue;

        let score = 0;
        const nameL = p.name.toLowerCase();
        const brandL = p.brand.toLowerCase();
        const catL = `${p.category} ${p.subcategory}`.toLowerCase();
        const descL = `${p.description} ${Object.values(p.specifications).join(' ')}`.toLowerCase();

        for (const tok of tokens) {
          if (brandL.includes(tok)) score += 10;
          if (nameL.includes(tok)) score += 8;
          if (catL.includes(tok)) score += 6;
          if (descL.includes(tok)) score += 3;
        }

        if (budgetInr !== null && p.lowestPriceInr <= budgetInr) {
          score += 4;
          // Reward products closer to the upper half of budget for quality recommendations
          if (p.lowestPriceInr >= budgetInr * 0.35) score += 2;
        }
        if (p.trending) score += 1.5;
        score += (p.averageRating - 4) * 1.5;

        if (tokens.length === 0 || score >= 6) {
          scored.push({ p, score });
        }
      }

      scored.sort((a, b) => b.score - a.score || b.p.averageRating - a.p.averageRating);
      chosen = scored.slice(0, 24).map((s) => s.p);

      // If strict filtering found too few items, broaden to top-rated items in the catalog or category
      if (chosen.length < 6) {
        const fallbackPool = summaries
          .filter((p) => !catFilter || p.category.toLowerCase() === catFilter)
          .filter((p) => budgetInr === null || p.lowestPriceInr <= budgetInr * 1.15)
          .sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.averageRating - a.averageRating)
          .slice(0, 16);
        const seen = new Set(chosen.map((c) => c.id));
        for (const item of fallbackPool) {
          if (!seen.has(item.id) && chosen.length < 20) {
            chosen.push(item);
            seen.add(item.id);
          }
        }
      }
    }

    const lines = chosen.map((p) => {
      const listings = (listingsByProduct.get(p.id) ?? [])
        .map((l) => {
          const mpName = mpMap.get(l.marketplaceId)?.name ?? l.marketplaceId;
          const conv = convertAmount(l.price + l.shippingCost, l.currency, currency, rates.rates);
          return `${mpName}: ${formatMoney(l.price, l.currency)} (~${formatMoney(conv, currency)}, shipping ${formatMoney(l.shippingCost, l.currency)}, rating ${l.rating}/5 from ${l.reviewCount} reviews, ${l.availability}, ${l.deliveryLabel})`;
        })
        .join(' | ');
      const specs = Object.entries(p.specifications)
        .slice(0, 5)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
      return `PRODUCT [${p.id}] ${p.name} | Brand: ${p.brand} | Category: ${p.category}/${p.subcategory} | Specs: ${specs} | Listings: ${listings}`;
    });

    const coupons = data.coupons
      .filter((c) => new Date(c.expiryDate).getTime() >= Date.now())
      .map((c) => `${c.code} (${c.marketplaceName}, ${c.title}, min ${formatMoney(c.minimumOrder, c.currency)}, ${c.verificationStatus})`)
      .join('; ');

    const context = `Display currency: ${currency}. Total verified catalog size: ${summaries.length} products across ${(cachedBrands ?? []).length} brands.\nTop Relevant Verified Products (${chosen.length}):\n${lines.join('\n')}\nActive Coupons: ${coupons}`;
    return { context, selected: chosen };
  }

  app.post('/api/ai/chat', optionalAuth, async (req: AuthedRequest, res) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const currency = (
      typeof req.body?.currency === 'string' ? req.body.currency.toUpperCase() : 'INR'
    ) as CurrencyCode;

    if (message.length < 2 || message.length > 1200) {
      res.status(400).json({ error: 'Enter a question between 2 and 1,200 characters.' });
      return;
    }

    const { context: catalogContext, selected: retrieved } = await retrieveRelevantCatalogForAi(
      message,
      currency,
    );
    const systemInstruction = [
      'You are Smart Shopping Assistant, an honest, expert Indian and international shopping advisor powered by Gemini.',
      'ONLY recommend products, prices, ratings, marketplaces, and coupons present in the Top Relevant Verified Products database below.',
      'NEVER invent prices, ratings, specifications, coupon codes, or live stock not listed in the database.',
      'When recommending a product, structure clearly with: Product name, Brand, Lowest verified price & marketplace, Key specs, Advantages, Disadvantages, and Why recommended.',
      'If a customer asks for an item not in our verified catalog or asks about unverified live stock, clearly state that it is not currently in our verified catalog and suggest the closest verified alternatives if relevant.',
      'Ask clarifying budget questions if the request is too broad.',
    ].join(' ');

    try {
      const result = await generateGeminiText({
        prompt: `${catalogContext}\n\nCustomer question: ${message}`,
        systemInstruction,
      });

      const lowerReply = result.text.toLowerCase();
      const explicitlyMentioned = retrieved.filter(
        (p) =>
          lowerReply.includes(p.name.toLowerCase().slice(0, 16)) ||
          (p.brand.length >= 3 && lowerReply.includes(p.brand.toLowerCase())),
      );
      const matchedProducts = (explicitlyMentioned.length > 0 ? explicitlyMentioned : retrieved).slice(0, 6);

      res.json({
        reply: result.text,
        model: result.model,
        recommendedProducts: matchedProducts,
      });
    } catch (error) {
      const errObj = error as { status?: number; code?: string; message?: string };
      res.status(errObj.status ?? 502).json({
        error: errObj.message ?? 'Unable to reach Gemini AI.',
        code: errObj.code ?? 'GEMINI_ERROR',
      });
    }
  });

  app.post('/api/ai/recommendations', optionalAuth, async (req, res) => {
    const budget = Number(req.body?.budget);
    const category = typeof req.body?.category === 'string' ? req.body.category : 'All';
    const preference = typeof req.body?.preference === 'string' ? req.body.preference.trim() : '';
    const currency = (
      typeof req.body?.currency === 'string' ? req.body.currency.toUpperCase() : 'INR'
    ) as CurrencyCode;

    if (!Number.isFinite(budget) || budget <= 0) {
      res.status(400).json({ error: 'Provide a positive budget amount.' });
      return;
    }

    const { context: catalogContext } = await retrieveRelevantCatalogForAi(
      `${category} ${preference}`,
      currency,
      { budget, category },
    );
    const prompt = `${catalogContext}\n\nFind the best verified products under ${formatMoney(budget, currency)} in category "${category}". Customer preferences: ${preference || 'best overall value and reliability'}. Explain pros, cons, and why each pick fits the budget.`;

    try {
      const result = await generateGeminiText({
        prompt,
        systemInstruction:
          'You are Smart Shopping Assistant. Recommend ONLY verified products from the provided catalog that fit the stated budget. If none fit under the budget, say so honestly and show the closest option.',
      });
      res.json({ reply: result.text, model: result.model });
    } catch (error) {
      const errObj = error as { status?: number; code?: string; message?: string };
      res.status(errObj.status ?? 502).json({
        error: errObj.message ?? 'Unable to generate recommendations.',
        code: errObj.code ?? 'GEMINI_ERROR',
      });
    }
  });

  app.post('/api/ai/compare', optionalAuth, async (req, res) => {
    const productIds: string[] = Array.isArray(req.body?.productIds)
      ? req.body.productIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];
    const currency = (
      typeof req.body?.currency === 'string' ? req.body.currency.toUpperCase() : 'INR'
    ) as CurrencyCode;
    if (productIds.length < 1) {
      res.status(400).json({ error: 'Provide at least 1 productId to analyze.' });
      return;
    }
    const data = repo.getData();
    const selected = data.products.filter((p) => productIds.includes(p.id));
    if (selected.length === 0) {
      res.status(404).json({ error: 'No matching products found.' });
      return;
    }
    const { context: catalogContext } = await retrieveRelevantCatalogForAi('', currency, {
      productIds,
    });
    const prompt = `${catalogContext}\n\nCompare these specific products in detail: ${selected.map((p) => p.name).join(' vs ')}. Summarize key specification trade-offs, lowest verified marketplace total price, seller reliability, advantages, disadvantages, and your final verdict.`;
    try {
      const result = await generateGeminiText({
        prompt,
        systemInstruction:
          'You are Smart Shopping Assistant. Provide a concise, structured comparison grounded strictly in the verified database listings and specs.',
      });
      res.json({ reply: result.text, model: result.model });
    } catch (error) {
      const errObj = error as { status?: number; code?: string; message?: string };
      res.status(errObj.status ?? 502).json({
        error: errObj.message ?? 'Unable to generate AI comparison.',
        code: errObj.code ?? 'GEMINI_ERROR',
      });
    }
  });

  app.post('/api/ai/help', async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (question.length < 3 || question.length > 600) {
      res.status(400).json({ error: 'Please enter a help question (3–600 characters).' });
      return;
    }
    const faqText = repo
      .getData()
      .faqs.map((f) => `[${f.section}] Q: ${f.question}\nA: ${f.answer}`)
      .join('\n\n');

    try {
      const result = await generateGeminiText({
        prompt: `Official Smart Shopping Assistant Help Center:\n${faqText}\n\nCustomer question: ${question}`,
        systemInstruction:
          'You are the Smart Shopping Assistant Help Center assistant. Answer strictly using the Help Center documentation provided. NEVER invent order status updates, refund approvals, or account modifications; advise opening a human support ticket when account-specific assistance is needed.',
      });
      res.json({ reply: result.text, model: result.model });
    } catch (error) {
      const errObj = error as { status?: number; code?: string; message?: string };
      res.status(errObj.status ?? 502).json({
        error: errObj.message ?? 'Help assistant unavailable.',
        code: errObj.code ?? 'GEMINI_ERROR',
      });
    }
  });

  // ---- 10. HELP CENTER & SUPPORT TICKETS ----
  app.get('/api/help/faqs', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const section = typeof req.query.section === 'string' ? req.query.section.trim() : '';
    const faqs = repo.getData().faqs.filter((f) => {
      if (section && section !== 'All' && f.section !== section) return false;
      if (q && !`${f.section} ${f.question} ${f.answer}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const sections = Array.from(new Set(repo.getData().faqs.map((f) => f.section)));
    res.json({ faqs, sections });
  });

  app.post('/api/support/tickets', optionalAuth, (req: AuthedRequest, res) => {
    const customerName = typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '';
    const email = validateEmailAddress(req.body?.email);
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : undefined;
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const attachmentName = typeof req.body?.attachmentName === 'string'
      ? req.body.attachmentName.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80)
      : undefined;

    if (customerName.length < 2 || !email || !category || subject.length < 4 || message.length < 10) {
      res.status(400).json({
        error: 'Please fill in your name, valid email, issue category, subject (4+ chars), and message (10+ chars).',
      });
      return;
    }

    const ticket: SupportTicket = {
      id: `tkt_${crypto.randomUUID()}`,
      userId: req.auth?.sub ?? null,
      ticketNumber: `SSA-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName,
      email,
      category,
      orderId: orderId || undefined,
      subject,
      message,
      attachmentName: attachmentName || undefined,
      status: 'open',
      createdAt: new Date().toISOString(),
    };

    const data = repo.getData();
    data.supportTickets.unshift(ticket);
    if (req.auth) {
      addNotification(
        req.auth.sub,
        `Support ticket ${ticket.ticketNumber} created`,
        `We received "${ticket.subject}". Our support team will reply here.`,
        'support',
        '/help',
      );
    }
    repo.save();
    res.status(201).json({ ticket });
  });

  app.get('/api/support/tickets', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const tickets = req.auth!.role === 'admin'
      ? data.supportTickets
      : data.supportTickets.filter(
          (t) => t.userId === req.auth!.sub || t.email === req.auth!.email,
        );
    res.json({ tickets });
  });

  app.get('/api/support/tickets/:id', requireAuth, (req: AuthedRequest, res) => {
    const ticket = repo.getData().supportTickets.find(
      (t) => t.id === req.params.id || t.ticketNumber === req.params.id,
    );
    if (!ticket) {
      res.status(404).json({ error: 'Support ticket not found.' });
      return;
    }
    if (
      req.auth!.role !== 'admin' &&
      ticket.userId !== req.auth!.sub &&
      ticket.email !== req.auth!.email
    ) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    res.json({ ticket });
  });

  // ---- 11. NOTIFICATIONS ----
  app.get('/api/notifications', requireAuth, (req: AuthedRequest, res) => {
    const notifications = repo.getData().notifications.filter((n) => n.userId === req.auth!.sub);
    res.json({
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
    });
  });

  app.put('/api/notifications/:id/read', requireAuth, (req: AuthedRequest, res) => {
    const item = repo.getData().notifications.find(
      (n) => n.id === req.params.id && n.userId === req.auth!.sub,
    );
    if (!item) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }
    item.read = true;
    repo.save();
    res.json({ notification: item });
  });

  app.delete('/api/notifications/:id', requireAuth, (req: AuthedRequest, res) => {
    const data = repo.getData();
    data.notifications = data.notifications.filter(
      (n) => !(n.id === req.params.id && n.userId === req.auth!.sub),
    );
    repo.save();
    res.json({ ok: true });
  });

  // ---- 12. ADMIN ACCESS & DASHBOARD ----
  app.get('/api/admin/status', (_req, res) => {
    const configuredViaEnv = Boolean(getEnvAdminPasscode(options.adminPasscodeOverride));
    const claimed = Boolean(repo.getData().adminConfig.claimedPasscodeHash);
    const status: AdminStatus = {
      configuredViaEnv,
      claimed,
      requiresSetup: !configuredViaEnv && !claimed,
    };
    res.json(status);
  });

  app.post('/api/admin/claim', async (req, res) => {
    const envPass = getEnvAdminPasscode(options.adminPasscodeOverride);
    const data = repo.getData();
    if (envPass || data.adminConfig.claimedPasscodeHash) {
      res.status(409).json({
        error: 'Administrator access is already configured. Please sign in with the admin passcode.',
      });
      return;
    }
    const email = validateEmailAddress(req.body?.email) ?? 'admin@smartshopping.local';
    const passcode = validatePasswordStrength(req.body?.passcode);
    if (!passcode) {
      res.status(400).json({ error: 'Admin passcode must be at least 8 characters long.' });
      return;
    }
    data.adminConfig = {
      claimedPasscodeHash: await hashPasswordBcrypt(passcode),
      claimedEmail: email,
      claimedAt: new Date().toISOString(),
    };
    logAdminAction({ sub: 'admin_console', email }, 'CLAIMED_ADMIN_ACCESS', 'admin', 'admin_console');
    repo.save();

    const token = jwtService.sign({
      sub: 'admin_console',
      email,
      username: 'admin',
      name: 'Platform Admin',
      role: 'admin',
    }, true);
    setSessionCookie(req, res, token, true);
    res.status(201).json({
      token,
      user: {
        id: 'admin_console',
        name: 'Platform Admin',
        email,
        username: 'admin',
        country: 'IN',
        preferredCurrency: 'INR',
        role: 'admin',
        emailVerified: true,
        createdAt: data.adminConfig.claimedAt!,
      } satisfies UserPublic,
    });
  });

  app.post('/api/admin/login', async (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode) {
      res.status(400).json({ error: 'Admin passcode is required.' });
      return;
    }
    const envPass = getEnvAdminPasscode(options.adminPasscodeOverride);
    const data = repo.getData();
    let ok = false;
    if (envPass) {
      ok = verifyPlainSecretTimingSafe(passcode, envPass);
    } else if (data.adminConfig.claimedPasscodeHash) {
      ok = await verifyPasswordBcrypt(passcode, data.adminConfig.claimedPasscodeHash);
    } else {
      res.status(409).json({ error: 'Admin access has not been initialized yet. Complete first-run setup.' });
      return;
    }

    if (!ok) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }
    const email = data.adminConfig.claimedEmail ?? 'admin@smartshopping.local';
    const token = jwtService.sign({
      sub: 'admin_console',
      email,
      username: 'admin',
      name: 'Platform Admin',
      role: 'admin',
    }, true);
    setSessionCookie(req, res, token, true);
    res.json({
      token,
      user: {
        id: 'admin_console',
        name: 'Platform Admin',
        email,
        username: 'admin',
        country: 'IN',
        preferredCurrency: 'INR',
        role: 'admin',
        emailVerified: true,
        createdAt: data.adminConfig.claimedAt ?? new Date().toISOString(),
      } satisfies UserPublic,
    });
  });

  app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
    const data = repo.getData();
    const db = getDatabaseStatus();
    const rates = await getCurrencyRates();
    const summaries = await summarizeCatalogProducts();
    const paymentStatus = getPaymentGatewayStatus();
    const brands = Array.from(new Set(data.products.map((p) => p.brand))).sort();
    const qualityReport = auditCatalogImageIntegrity(data.products);

    res.json({
      stats: {
        users: data.users.length,
        products: data.products.length,
        brands: brands.length,
        listings: data.listings.length,
        marketplaces: data.marketplaces.length,
        categories: data.categories.length,
        activeCoupons: data.coupons.filter((c) => new Date(c.expiryDate).getTime() >= Date.now()).length,
        orders: data.orders.length,
        payments: data.payments.length,
        openTickets: data.supportTickets.filter((t) => t.status !== 'resolved').length,
        priceAlerts: data.priceTrackers.length,
      },
      integrations: {
        database: db,
        geminiConfigured: Boolean(
          process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY?.trim() !== 'MY_GEMINI_API_KEY',
        ),
        razorpayConfigured: paymentStatus.razorpayConfigured,
        currencySource: rates.source,
        currencyLastUpdated: rates.lastUpdated,
      },
      qualityReport,
      brands,
      products: summaries.slice(0, 40),
      totalProducts: summaries.length,
      listings: data.listings.slice(0, 120),
      categories: data.categories,
      marketplaces: data.marketplaces,
      coupons: data.coupons,
      payments: data.payments,
      recentLogs: data.adminLogs.slice(0, 25),
    });
  });

  app.get('/api/admin/products', requireAdmin, async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const brand = typeof req.query.brand === 'string' ? req.query.brand.trim().toLowerCase() : '';
    const pageRaw = Number(req.query.page);
    const limitRaw = Number(req.query.limit);
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
    const limit = Number.isFinite(limitRaw) && limitRaw >= 1 ? Math.min(100, Math.floor(limitRaw)) : 25;

    const summaries = await summarizeCatalogProducts();
    const filtered = summaries.filter((p) => {
      if (category && category !== 'All' && p.category.toLowerCase() !== category.toLowerCase()) return false;
      if (brand && !p.brand.toLowerCase().includes(brand)) return false;
      if (q && matchesMultiTokenQuery(p, q) === 0) return false;
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;

    res.json({
      products: filtered.slice(startIdx, startIdx + limit),
      total,
      page: safePage,
      limit,
      totalPages,
    });
  });

  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    res.json({ users: repo.getData().users.map(toPublicUser) });
  });

  app.post('/api/admin/categories', requireAdmin, (req: AuthedRequest, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const subcategories: string[] = Array.isArray(req.body?.subcategories)
      ? req.body.subcategories.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0).map((s: string) => s.trim())
      : [];

    if (name.length < 2 || name.length > 60) {
      res.status(400).json({ error: 'Category name must be 2–60 characters.' });
      return;
    }
    const data = repo.getData();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (data.categories.some((c) => c.slug === slug)) {
      res.status(409).json({ error: 'Category already exists.' });
      return;
    }
    const category = {
      id: `cat-${slug}`,
      name,
      slug,
      description: description || `${name} products across verified marketplaces.`,
      accentBg: '#E9E2FF',
      subcategories: subcategories.length > 0 ? subcategories : ['General'],
    };
    data.categories.push(category);
    logAdminAction(req.auth!, 'CREATE_CATEGORY', 'category', category.id);
    repo.save();
    res.status(201).json({ category });
  });

  app.post('/api/admin/products', requireAdmin, (req: AuthedRequest, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const brand = typeof req.body?.brand === 'string' ? req.body.brand.trim() : '';
    const modelNumber = typeof req.body?.modelNumber === 'string' && req.body.modelNumber.trim()
      ? req.body.modelNumber.trim()
      : `MOD-${Math.floor(1000 + Math.random() * 9000)}`;
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const subcategory = typeof req.body?.subcategory === 'string' && req.body.subcategory.trim()
      ? req.body.subcategory.trim()
      : 'General';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const price = Number(req.body?.price);
    const originalPrice = req.body?.originalPrice ? Number(req.body.originalPrice) : price;
    const marketplaceId = typeof req.body?.marketplaceId === 'string' && req.body.marketplaceId.trim()
      ? req.body.marketplaceId.trim()
      : 'amazon-in';
    const customImage = typeof req.body?.imageUrl === 'string' && req.body.imageUrl.trim()
      ? req.body.imageUrl.trim()
      : null;

    if (name.length < 2 || brand.length < 2 || !category || description.length < 10) {
      res.status(400).json({ error: 'Provide product name, brand, category, and description (10+ chars).' });
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Price must be a positive number.' });
      return;
    }
    if (customImage && !isSafeExternalUrl(customImage) && !isValidProductImageUrl(customImage)) {
      res.status(400).json({ error: 'Image URL must be a safe local asset path or HTTPS URL.' });
      return;
    }

    const data = repo.getData();
    const id = `prod-${crypto.randomBytes(4).toString('hex')}`;
    const productImages = buildUniqueProductImageGallery(id, customImage);
    const primaryImage = productImages[0];
    const product: Product = {
      id,
      name,
      brand,
      modelNumber,
      category,
      subcategory,
      description,
      specifications: {
        Brand: brand,
        Model: modelNumber,
        Category: category,
      },
      images: productImages,
      identifiers: { sku: modelNumber },
      variants: [{ id: 'v1', label: 'Standard Edition' }],
      trending: Boolean(req.body?.trending),
      createdAt: new Date().toISOString(),
    };

    const mp = data.marketplaces.find((m) => m.id === marketplaceId);
    const listing: ProductListing = {
      id: `lst-${crypto.randomBytes(4).toString('hex')}`,
      productId: id,
      marketplaceId,
      seller: `${brand} Authorized Seller`,
      sellerReliabilityScore: 4.7,
      variantLabel: 'Standard Edition',
      price: Math.round(price),
      originalPrice: Math.max(Math.round(price), Math.round(originalPrice)),
      currency: 'INR',
      shippingCost: 0,
      taxAmount: 0,
      taxNote: 'Inclusive of GST',
      availability: 'in_stock',
      deliveryEstimateDays: 3,
      deliveryLabel: '2–3 days',
      returnPolicyDays: 7,
      rating: 4.6,
      reviewCount: 1,
      warranty: '1 Year Warranty',
      productUrl: mp?.website ?? 'https://www.amazon.in',
      imageUrl: primaryImage,
      lastUpdated: new Date().toISOString(),
      verificationStatus: 'manual_verified',
    };

    data.products.unshift(product);
    data.listings.unshift(listing);
    data.priceHistory.push({
      id: `ph-${crypto.randomUUID()}`,
      productId: id,
      marketplaceId,
      price: listing.price,
      currency: listing.currency,
      recordedAt: new Date().toISOString(),
    });
    logAdminAction(req.auth!, 'CREATE_PRODUCT', 'product', id);
    invalidateCatalogCache();
    repo.save();
    res.status(201).json({ product, listing });
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req: AuthedRequest, res) => {
    const data = repo.getData();
    const product = data.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    if (typeof req.body?.name === 'string' && req.body.name.trim().length >= 2) {
      product.name = req.body.name.trim();
    }
    if (req.body?.trending !== undefined) {
      product.trending = Boolean(req.body.trending);
    }

    let triggeredNotifications = 0;
    if (req.body?.price !== undefined) {
      const nextPrice = Number(req.body.price);
      if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        res.status(400).json({ error: 'Price must be positive.' });
        return;
      }
      const targetListingId = typeof req.body?.listingId === 'string' ? req.body.listingId : '';
      const listing = targetListingId
        ? data.listings.find((l) => l.id === targetListingId && l.productId === product.id)
        : data.listings.find((l) => l.productId === product.id);
      if (listing) {
        const cleanPrice = Math.round(nextPrice * 100) / 100;
        if (cleanPrice !== listing.price) {
          listing.price = cleanPrice;
          listing.lastUpdated = new Date().toISOString();
          data.priceHistory.push({
            id: `ph-${crypto.randomUUID()}`,
            productId: product.id,
            marketplaceId: listing.marketplaceId,
            price: cleanPrice,
            currency: listing.currency,
            recordedAt: new Date().toISOString(),
          });

          // Evaluate user price trackers & push notifications when target reached!
          const rates = await getCurrencyRates();
          const mpName = data.marketplaces.find((m) => m.id === listing.marketplaceId)?.name ?? listing.marketplaceId;
          for (const tracker of data.priceTrackers) {
            if (tracker.productId === product.id && tracker.active) {
              const converted = convertAmount(
                cleanPrice + listing.shippingCost,
                listing.currency,
                tracker.currency,
                rates.rates,
              );
              if (converted <= tracker.targetPrice) {
                triggeredNotifications++;
                addNotification(
                  tracker.userId,
                  `Target price reached: ${product.name}`,
                  `Now ${formatMoney(converted, tracker.currency)} on ${mpName} (your target: ${formatMoney(tracker.targetPrice, tracker.currency)}).`,
                  'price_drop',
                  `/products/${product.id}`,
                );
              }
            }
          }
        }
      }
    }

    logAdminAction(req.auth!, 'UPDATE_PRODUCT', 'product', product.id);
    invalidateCatalogCache();
    repo.save();
    res.json({ product, triggeredNotifications });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const idx = data.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const [removed] = data.products.splice(idx, 1);
    data.listings = data.listings.filter((l) => l.productId !== removed.id);
    data.priceTrackers = data.priceTrackers.filter((t) => t.productId !== removed.id);
    for (const uid of Object.keys(data.wishlists)) {
      data.wishlists[uid] = data.wishlists[uid].filter((pid) => pid !== removed.id);
    }
    logAdminAction(req.auth!, 'DELETE_PRODUCT', 'product', removed.id);
    invalidateCatalogCache();
    repo.save();
    res.json({ ok: true, deletedId: removed.id });
  });

  app.post('/api/admin/coupons', requireAdmin, (req: AuthedRequest, res) => {
    const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    const marketplaceId = typeof req.body?.marketplaceId === 'string' ? req.body.marketplaceId.trim() : 'amazon-in';
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const discountValue = Number(req.body?.discountValue);
    const minimumOrder = Number(req.body?.minimumOrder) || 0;
    const maximumDiscount = Number(req.body?.maximumDiscount) || discountValue;
    const discountType = req.body?.discountType === 'flat' ? 'flat' : 'percentage';
    const expiryDate = typeof req.body?.expiryDate === 'string' && req.body.expiryDate
      ? req.body.expiryDate
      : '2027-06-30T23:59:59.000Z';

    if (code.length < 3 || title.length < 3 || !Number.isFinite(discountValue) || discountValue <= 0) {
      res.status(400).json({ error: 'Coupon code, title, and positive discount value are required.' });
      return;
    }

    const data = repo.getData();
    const mp = data.marketplaces.find((m) => m.id === marketplaceId);
    const coupon = {
      id: `cpn-${crypto.randomBytes(4).toString('hex')}`,
      code,
      marketplaceId,
      marketplaceName: mp?.name ?? marketplaceId,
      title,
      description: description || title,
      discountType: discountType as 'percentage' | 'flat',
      discountValue,
      currency: 'INR' as CurrencyCode,
      minimumOrder,
      maximumDiscount,
      applicableCategories: Array.isArray(req.body?.applicableCategories) && req.body.applicableCategories.length > 0
        ? req.body.applicableCategories
        : ['Electronics'],
      paymentConditions: typeof req.body?.paymentConditions === 'string' && req.body.paymentConditions.trim()
        ? req.body.paymentConditions.trim()
        : 'All eligible payment modes',
      expiryDate,
      terms: typeof req.body?.terms === 'string' && req.body.terms.trim()
        ? req.body.terms.trim()
        : 'Verified by platform administrator.',
      verificationStatus: (req.body?.verificationStatus === 'unverified' ? 'unverified' : 'verified') as 'verified' | 'unverified',
      offerType: 'coupon' as const,
    };

    data.coupons.unshift(coupon);
    logAdminAction(req.auth!, 'CREATE_COUPON', 'coupon', coupon.id);
    repo.save();
    res.status(201).json({ coupon });
  });

  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json({ orders: repo.getData().orders });
  });

  app.put('/api/admin/orders/:id', requireAdmin, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const order = data.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (typeof req.body?.orderStatus === 'string' && req.body.orderStatus.trim()) {
      order.orderStatus = req.body.orderStatus.trim() as OrderStatus;
    }
    if (typeof req.body?.paymentStatus === 'string' && req.body.paymentStatus.trim()) {
      order.paymentStatus = req.body.paymentStatus.trim() as OrderRecord['paymentStatus'];
      const payment = data.payments.find((p) => p.orderId === order.id);
      if (payment) {
        if (order.paymentStatus === 'paid' || order.paymentStatus === 'failed' || order.paymentStatus === 'refunded' || order.paymentStatus === 'pending_collection') {
          payment.status = order.paymentStatus;
          payment.updatedAt = new Date().toISOString();
        }
      }
    }
    if (typeof req.body?.trackingNumber === 'string') {
      order.trackingNumber = req.body.trackingNumber.trim();
    }
    if (typeof req.body?.courier === 'string') {
      order.courier = req.body.courier.trim();
    }
    if (order.trackingNumber && order.courier) {
      order.courierTrackingUrl = buildOfficialCourierUrl(order.courier, order.trackingNumber);
    }
    data.trackingEvents.push({
      id: `evt_${crypto.randomUUID()}`,
      orderId: order.id,
      status: order.orderStatus,
      location: order.deliveryAddress.city,
      description: `Admin updated order status to ${order.orderStatus.replace(/_/g, ' ')}.`,
      eventDate: new Date().toISOString(),
      source: 'system_checkout',
    });
    addNotification(
      order.userId,
      `Order ${order.id} updated`,
      `Status is now ${order.orderStatus.replace(/_/g, ' ')}.`,
      'order',
      '/orders',
    );
    logAdminAction(req.auth!, 'UPDATE_ORDER', 'order', order.id);
    repo.save();
    res.json({ order });
  });

  // Sanitized payment records only — no raw card/CVV/UPI PIN fields exist
  app.get('/api/admin/payments', requireAdmin, (_req, res) => {
    res.json({ payments: repo.getData().payments });
  });

  app.post('/api/admin/notifications', requireAdmin, (req: AuthedRequest, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
    const type = (
      ['price_drop', 'coupon', 'order', 'support', 'security'].includes(req.body?.type)
        ? req.body.type
        : 'coupon'
    ) as NotificationItem['type'];
    if (title.length < 3 || message.length < 5) {
      res.status(400).json({ error: 'Title (3+ chars) and message (5+ chars) are required.' });
      return;
    }
    const data = repo.getData();
    const targets = userId
      ? data.users.filter((u) => u.id === userId)
      : data.users;
    for (const u of targets) {
      addNotification(u.id, title, message, type, '/dashboard');
    }
    logAdminAction(req.auth!, 'SEND_NOTIFICATION', 'notification', userId || 'all_users');
    repo.save();
    res.status(201).json({ sentCount: targets.length });
  });

  app.get('/api/admin/support-tickets', requireAdmin, (_req, res) => {
    res.json({ tickets: repo.getData().supportTickets });
  });

  app.put('/api/admin/support-tickets/:id', requireAdmin, (req: AuthedRequest, res) => {
    const data = repo.getData();
    const ticket = data.supportTickets.find((t) => t.id === req.params.id);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    if (req.body?.status === 'open' || req.body?.status === 'in_progress' || req.body?.status === 'resolved') {
      ticket.status = req.body.status;
    }
    if (typeof req.body?.adminResponse === 'string') {
      ticket.adminResponse = req.body.adminResponse.trim();
    }
    if (ticket.userId) {
      addNotification(
        ticket.userId,
        `Support update on ${ticket.ticketNumber}`,
        ticket.adminResponse || `Ticket status changed to ${ticket.status}.`,
        'support',
        '/help',
      );
    }
    logAdminAction(req.auth!, 'UPDATE_TICKET', 'support_ticket', ticket.id);
    repo.save();
    res.json({ ticket });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  return { app, repo, jwtService };
}
