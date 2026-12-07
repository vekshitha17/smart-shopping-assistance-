import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import type {
  AddressRecord,
  AdminLogItem,
  CartItem,
  CategoryDef,
  Coupon,
  CurrencyCode,
  HelpFaq,
  Marketplace,
  NotificationItem,
  OrderRecord,
  PaymentRecord,
  PriceHistoryPoint,
  PriceTrackerItem,
  Product,
  ProductListing,
  ProductReview,
  SupportTicket,
  TrackingEvent,
} from '../../src/types/ssa';
import {
  AddressModel,
  OrderModel,
  PaymentModel,
  ReviewModel,
  SsaSnapshotModel,
  UserModel,
} from '../models/schemas';
import { buildExpandedSeedCatalog } from './catalogSeed';

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  username: string;
  phone?: string;
  passwordHash: string;
  country: string;
  preferredCurrency: CurrencyCode;
  role: 'user' | 'admin';
  emailVerified: boolean;
  resetTokenHash?: string | null;
  resetTokenExpiresAt?: number | null;
  recentSearches: string[];
  recentlyViewedIds: string[];
  createdAt: string;
}

export interface PersistedSsaState {
  catalogVersion: number;
  categories: CategoryDef[];
  marketplaces: Marketplace[];
  products: Product[];
  listings: ProductListing[];
  priceHistory: PriceHistoryPoint[];
  coupons: Coupon[];
  faqs: HelpFaq[];
  users: StoredUserRecord[];
  addresses: AddressRecord[];
  carts: Record<string, CartItem[]>;
  wishlists: Record<string, string[]>;
  priceTrackers: PriceTrackerItem[];
  orders: OrderRecord[];
  payments: PaymentRecord[];
  trackingEvents: TrackingEvent[];
  notifications: NotificationItem[];
  supportTickets: SupportTicket[];
  reviews: ProductReview[];
  adminLogs: AdminLogItem[];
  adminConfig: {
    claimedPasscodeHash: string | null;
    claimedEmail: string | null;
    claimedAt: string | null;
  };
}

const CURRENT_CATALOG_VERSION = 4;

export const SEED_CATEGORIES: CategoryDef[] = [
  {
    id: 'cat-electronics',
    name: 'Electronics',
    slug: 'electronics',
    description: 'Smartphones, laptops, tablets, earbuds, cameras, monitors, and desk accessories.',
    accentBg: '#EEF4FF',
    subcategories: ['Smartphones', 'Laptops', 'Tablets', 'Headphones', 'Earbuds', 'Smartwatches', 'Televisions', 'Cameras', 'Speakers', 'Computer Accessories'],
  },
  {
    id: 'cat-fashion',
    name: 'Fashion',
    slug: 'fashion',
    description: 'Men’s & women’s apparel, footwear, watches, jewellery, ethnic wear, and handbags.',
    accentBg: '#FFF5F0',
    subcategories: ["Men's Clothing", "Women's Clothing", 'Footwear', 'Watches', 'Jewellery', 'Handbags'],
  },
  {
    id: 'cat-beauty',
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    description: 'Dermatologist skincare, moisturizers, sunscreens, haircare, makeup, and grooming.',
    accentBg: '#FFF0F5',
    subcategories: ['Skincare', 'Moisturizers', 'Sunscreens', 'Haircare', 'Makeup', 'Grooming'],
  },
  {
    id: 'cat-home',
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    description: 'Home appliances, kitchen appliances, cookware, water purifiers, lighting, and furniture.',
    accentBg: '#F6F4EC',
    subcategories: ['Home Appliances', 'Kitchen Appliances', 'Cookware', 'Lighting', 'Furniture', 'Storage'],
  },
  {
    id: 'cat-grocery',
    name: 'Grocery & Food',
    slug: 'grocery-food',
    description: 'Pantry staples, cold-pressed oils, dairy, snacks, beverages, and household essentials.',
    accentBg: '#F0F9EE',
    subcategories: ['Food Items', 'Beverages', 'Snacks', 'Household Essentials', 'Cleaning Supplies'],
  },
  {
    id: 'cat-baby',
    name: 'Baby & Kids',
    slug: 'baby-kids',
    description: 'Gentle baby care, diapers & wipes, strollers, kids clothing, school bags, and learning kits.',
    accentBg: '#FFF4E9',
    subcategories: ['Baby Care', 'Diapers & Wipes', 'Baby Clothing', 'School Bags', 'Learning Products'],
  },
  {
    id: 'cat-toys',
    name: 'Toys & Games',
    slug: 'toys-games',
    description: 'LEGO building sets, board games, puzzles, STEM kits, action vehicles, and pretend play.',
    accentBg: '#FFF9E9',
    subcategories: ['Building Blocks', 'Board Games', 'Puzzles', 'STEM Toys', 'Action & Vehicles', 'Dolls & Pretend Play', 'Arts & Crafts', 'Infant & Toddler Toys'],
  },
  {
    id: 'cat-sports',
    name: 'Sports & Fitness',
    slug: 'sports-fitness',
    description: 'GPS smartwatches, home gym equipment, yoga mats, cricket, badminton, and activewear.',
    accentBg: '#EEF8F1',
    subcategories: ['Fitness Accessories', 'Gym Equipment', 'Yoga Products', 'Sportswear', 'Outdoor Equipment'],
  },
  {
    id: 'cat-books',
    name: 'Books & Stationery',
    slug: 'books-stationery',
    description: 'Bestselling novels, competitive exam guides, technical books, journals, and fine pens.',
    accentBg: '#F8F3EA',
    subcategories: ['Novels', 'Academic Books', 'Competitive Exam Books', 'Stationery', 'Office Supplies'],
  },
  {
    id: 'cat-automotive',
    name: 'Automotive',
    slug: 'automotive',
    description: '4K dash cams, ISI helmets, tyre inflators, bike gear, and ceramic vehicle care.',
    accentBg: '#EFF3F8',
    subcategories: ['Car Accessories', 'Bike Accessories', 'Vehicle Care'],
  },
];

export const SEED_MARKETPLACES: Marketplace[] = [
  { id: 'amazon-in', name: 'Amazon India', country: 'IN', website: 'https://www.amazon.in', integrationType: 'affiliate-feed', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'flipkart', name: 'Flipkart', country: 'IN', website: 'https://www.flipkart.com', integrationType: 'affiliate-feed', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'croma', name: 'Croma', country: 'IN', website: 'https://www.croma.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'reliance-digital', name: 'Reliance Digital', country: 'IN', website: 'https://www.reliancedigital.in', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'vijay-sales', name: 'Vijay Sales', country: 'IN', website: 'https://www.vijaysales.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'tata-cliq', name: 'Tata CLiQ', country: 'IN', website: 'https://www.tatacliq.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'myntra', name: 'Myntra', country: 'IN', website: 'https://www.myntra.com', integrationType: 'affiliate-feed', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'ajio', name: 'AJIO', country: 'IN', website: 'https://www.ajio.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'meesho', name: 'Meesho', country: 'IN', website: 'https://www.meesho.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'nykaa', name: 'Nykaa', country: 'IN', website: 'https://www.nykaa.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'jiomart', name: 'JioMart', country: 'IN', website: 'https://www.jiomart.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'bigbasket', name: 'BigBasket', country: 'IN', website: 'https://www.bigbasket.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'firstcry', name: 'FirstCry', country: 'IN', website: 'https://www.firstcry.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'pepperfry', name: 'Pepperfry', country: 'IN', website: 'https://www.pepperfry.com', integrationType: 'authorized-manual', supportedCurrencies: ['INR'], checkoutMode: 'external-redirect', active: true },
  { id: 'amazon-us', name: 'Amazon US (Global)', country: 'US', website: 'https://www.amazon.com', integrationType: 'affiliate-feed', supportedCurrencies: ['USD'], checkoutMode: 'external-redirect', active: true },
  { id: 'noon-ae', name: 'Noon UAE (Global)', country: 'AE', website: 'https://www.noon.com', integrationType: 'authorized-manual', supportedCurrencies: ['AED'], checkoutMode: 'external-redirect', active: true },
];

export const SEED_COUPONS: Coupon[] = [
  {
    id: 'cpn-amz-hdfc',
    code: 'HDFCELEC10',
    marketplaceId: 'amazon-in',
    marketplaceName: 'Amazon India',
    title: '10% Instant Bank Discount on Electronics',
    description: 'Save up to ₹1,750 on eligible Electronics, Smartphones & Laptops using HDFC Cards.',
    discountType: 'percentage',
    discountValue: 10,
    currency: 'INR',
    minimumOrder: 5000,
    maximumDiscount: 1750,
    applicableCategories: ['Electronics', 'Automotive'],
    paymentConditions: 'HDFC Bank Credit Card & EMI transactions',
    expiryDate: '2027-06-30T23:59:59.000Z',
    terms: 'Demonstration promotional rule — verify final eligibility at checkout.',
    verificationStatus: 'verified',
    offerType: 'bank',
  },
  {
    id: 'cpn-flp-fest',
    code: 'SMARTFLIP500',
    marketplaceId: 'flipkart',
    marketplaceName: 'Flipkart',
    title: 'Flat ₹500 Off on Appliances & Wearables',
    description: 'Instant savings on Home & Kitchen appliances, Electronics, and Fitness wearables above ₹4,999.',
    discountType: 'flat',
    discountValue: 500,
    currency: 'INR',
    minimumOrder: 4999,
    maximumDiscount: 500,
    applicableCategories: ['Home & Kitchen', 'Sports & Fitness', 'Electronics'],
    paymentConditions: 'UPI, NetBanking, or Credit/Debit Cards',
    expiryDate: '2027-05-31T23:59:59.000Z',
    terms: 'Applicable on eligible Flipkart listings.',
    verificationStatus: 'verified',
    offerType: 'festival',
  },
  {
    id: 'cpn-myn-first',
    code: 'MYNTRA300',
    marketplaceId: 'myntra',
    marketplaceName: 'Myntra',
    title: '₹300 Off on Fashion Orders',
    description: 'Flat ₹300 savings on Apparel, Footwear, and Accessories above ₹1,999.',
    discountType: 'flat',
    discountValue: 300,
    currency: 'INR',
    minimumOrder: 1999,
    maximumDiscount: 300,
    applicableCategories: ['Fashion'],
    paymentConditions: 'Valid on UPI and Card payments',
    expiryDate: '2027-06-30T23:59:59.000Z',
    terms: 'Applicable on eligible fashion brands.',
    verificationStatus: 'verified',
    offerType: 'first-order',
  },
  {
    id: 'cpn-nyk-glow',
    code: 'NYKAAGLOW15',
    marketplaceId: 'nykaa',
    marketplaceName: 'Nykaa',
    title: '15% Off Skincare & Beauty',
    description: 'Save up to ₹400 on dermatologist-tested skincare, sunscreen, and beauty orders over ₹999.',
    discountType: 'percentage',
    discountValue: 15,
    currency: 'INR',
    minimumOrder: 999,
    maximumDiscount: 400,
    applicableCategories: ['Beauty & Personal Care'],
    paymentConditions: 'All payment methods including UPI',
    expiryDate: '2027-05-15T23:59:59.000Z',
    terms: 'Not combinable with gift vouchers.',
    verificationStatus: 'verified',
    offerType: 'coupon',
  },
  {
    id: 'cpn-bb-free',
    code: 'BBFREESHIP',
    marketplaceId: 'bigbasket',
    marketplaceName: 'BigBasket',
    title: '5% Savings on Grocery Essentials',
    description: 'Save up to ₹250 on Grocery & Food orders above ₹1,000.',
    discountType: 'percentage',
    discountValue: 5,
    currency: 'INR',
    minimumOrder: 1000,
    maximumDiscount: 250,
    applicableCategories: ['Grocery & Food'],
    paymentConditions: 'UPI or Wallet payments',
    expiryDate: '2027-04-30T23:59:59.000Z',
    terms: 'Community-tracked offer — verify at checkout.',
    verificationStatus: 'unverified',
    offerType: 'cashback',
  },
  {
    id: 'cpn-ssa-welcome',
    code: 'SAVE250',
    marketplaceId: 'amazon-in',
    marketplaceName: 'Amazon India',
    title: 'Flat ₹250 Off Multi-Category Orders',
    description: 'Flat ₹250 off on eligible orders above ₹1,499 across Books, Baby, Toys, Sports, and Home.',
    discountType: 'flat',
    discountValue: 250,
    currency: 'INR',
    minimumOrder: 1499,
    maximumDiscount: 250,
    applicableCategories: ['Books & Stationery', 'Baby & Kids', 'Toys & Games', 'Sports & Fitness', 'Home & Kitchen', 'Electronics', 'Fashion'],
    paymentConditions: 'UPI, Debit/Credit Card, or COD',
    expiryDate: '2027-08-31T23:59:59.000Z',
    terms: 'Valid once per order on orders ₹1,499 and above.',
    verificationStatus: 'verified',
    offerType: 'coupon',
  },
  {
    id: 'cpn-expired-diwali',
    code: 'DIWALIBONUS20',
    marketplaceId: 'croma',
    marketplaceName: 'Croma',
    title: 'Diwali Festive 20% Off (Expired)',
    description: 'Seasonal Diwali offer on home electronics — shown in expired archive.',
    discountType: 'percentage',
    discountValue: 20,
    currency: 'INR',
    minimumOrder: 10000,
    maximumDiscount: 2500,
    applicableCategories: ['Electronics'],
    paymentConditions: 'Selected bank cards',
    expiryDate: '2026-11-05T23:59:59.000Z',
    terms: 'Expired seasonal promotion.',
    verificationStatus: 'verified',
    offerType: 'festival',
  },
];

export const SEED_FAQS: HelpFaq[] = [
  { id: 'faq-1', section: 'Getting Started', question: 'How does Smart Shopping Assistant compare prices?', answer: 'We organize product listings across major Indian and global marketplaces (Amazon India, Flipkart, Myntra, Nykaa, Croma, Reliance Digital, BigBasket, FirstCry, and more), factor in shipping and applicable taxes, and highlight lowest landed totals and overall value. Demonstration catalog entries are clearly labeled so you never confuse sample data with live scraped prices.' },
  { id: 'faq-2', section: 'Account and Login Issues', question: 'Why is login required before checkout?', answer: 'Mandatory authentication before checkout ensures your delivery addresses, selected cart items, orders, payment references, and tracking history are safely persisted to your account across sessions. Any items you add as a guest are automatically preserved and merged into your account cart as soon as you sign in.' },
  { id: 'faq-3', section: 'Product Search', question: 'Can I filter products by brand, subcategory, price range, and rating?', answer: 'Yes. On the Products page you can filter by category, subcategory, brand, minimum/maximum price, minimum rating, marketplace, stock status, and sort by price, rating, or discount.' },
  { id: 'faq-4', section: 'Price Comparison', question: 'Why do international offers show an "Estimate" warning?', answer: 'Currency conversion alone does not equal the final landed cost. Cross-border listings may incur customs duties, import GST/VAT, and card foreign-exchange fees, and Cash on Delivery is disabled for international shipments.' },
  { id: 'faq-5', section: 'Coupons and Discounts', question: 'How do I know if a coupon code is verified?', answer: 'Every coupon displays its verification status, minimum order requirement, maximum discount cap, payment conditions, and expiry date. Expired coupons are separated into the Expired archive.' },
  { id: 'faq-6', section: 'Shopping Cart', question: 'What is the difference between my Smart Shopping Cart and a Marketplace Cart?', answer: 'Your Smart Shopping Cart unifies products from multiple shopping websites in one workspace so you can choose specific items, apply coupons, compare totals, and check COD eligibility before checkout.' },
  { id: 'faq-7', section: 'Orders and Checkout', question: 'What payment methods are supported at checkout?', answer: 'During Step 3 of Checkout you choose between UPI (Google Pay, PhonePe, Paytm, or other UPI apps), Debit/Credit Card (Visa, Mastercard, RuPay via hosted gateway checkout), or Cash on Delivery (COD) for eligible domestic orders up to ₹50,000. We never collect or store raw card numbers, CVV, or UPI PINs.' },
  { id: 'faq-8', section: 'Package Tracking', question: 'How do I track a package or cancel an order?', answer: 'Visit My Orders to view your order history, cancel eligible unshipped orders, request returns on delivered orders, or open Order Tracking to link your courier tracking number (Delhivery, Blue Dart, Ekart, India Post, DHL, FedEx) and view official tracking links.' },
  { id: 'faq-9', section: 'Returns and Refunds', question: 'How do returns and refunds work?', answer: 'Eligible delivered orders can submit a return request directly from My Orders, and marketplace purchases also follow the seller return window displayed on each product listing (e.g., 7-day or 14-day return window).' },
  { id: 'faq-10', section: 'Payments and Security', question: 'How are my account and payments protected?', answer: 'Passwords are hashed with bcrypt, sessions use signed HttpOnly cookies and revocable JWT tokens, online payment confirmations require server-side HMAC-SHA256 gateway verification, and raw card/UPI credentials are never accepted or stored.' },
  { id: 'faq-11', section: 'Currency and International Shopping', question: 'Which currencies are supported?', answer: 'India (INR ₹) is the default market, alongside USD ($), EUR (€), GBP (£), AED, CAD, AUD, SGD, and JPY with clearly timestamped exchange rates.' },
  { id: 'faq-12', section: 'Privacy and Account Settings', question: 'How can I manage my saved addresses or contact support?', answer: 'Manage your Home, Work, and Other delivery addresses from your Profile page or directly during Checkout Step 2. Submit a support ticket anytime from the Help Center.' },
];

function createInitialState(): PersistedSsaState {
  const expanded = buildExpandedSeedCatalog();
  return {
    catalogVersion: CURRENT_CATALOG_VERSION,
    categories: SEED_CATEGORIES.map((c) => ({ ...c, subcategories: [...c.subcategories] })),
    marketplaces: SEED_MARKETPLACES.map((m) => ({ ...m, supportedCurrencies: [...m.supportedCurrencies] })),
    products: expanded.products,
    listings: expanded.listings,
    priceHistory: expanded.priceHistory,
    coupons: SEED_COUPONS.map((c) => ({ ...c, applicableCategories: [...c.applicableCategories] })),
    faqs: SEED_FAQS.map((f) => ({ ...f })),
    users: [],
    addresses: [],
    carts: {},
    wishlists: {},
    priceTrackers: [],
    orders: [],
    payments: [],
    trackingEvents: [],
    notifications: [],
    supportTickets: [],
    reviews: [],
    adminLogs: [],
    adminConfig: {
      claimedPasscodeHash: null,
      claimedEmail: null,
      claimedAt: null,
    },
  };
}

function hydrateStateWithDefaults(parsed: Partial<PersistedSsaState>): PersistedSsaState {
  const defaults = createInitialState();
  const needsCatalogUpgrade =
    !parsed.catalogVersion ||
    parsed.catalogVersion < CURRENT_CATALOG_VERSION ||
    !Array.isArray(parsed.products) ||
    parsed.products.length < 1000;

  return {
    catalogVersion: CURRENT_CATALOG_VERSION,
    categories: needsCatalogUpgrade
      ? defaults.categories
      : Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : defaults.categories,
    marketplaces: Array.isArray(parsed.marketplaces) && parsed.marketplaces.length > 0
      ? parsed.marketplaces
      : defaults.marketplaces,
    products: needsCatalogUpgrade ? defaults.products : parsed.products!,
    listings: needsCatalogUpgrade
      ? defaults.listings
      : Array.isArray(parsed.listings) && parsed.listings.length > 0
        ? parsed.listings
        : defaults.listings,
    priceHistory: needsCatalogUpgrade
      ? defaults.priceHistory
      : Array.isArray(parsed.priceHistory) && parsed.priceHistory.length > 0
        ? parsed.priceHistory
        : defaults.priceHistory,
    coupons: needsCatalogUpgrade
      ? defaults.coupons
      : Array.isArray(parsed.coupons) && parsed.coupons.length > 0
        ? parsed.coupons
        : defaults.coupons,
    faqs: needsCatalogUpgrade
      ? defaults.faqs
      : Array.isArray(parsed.faqs) && parsed.faqs.length > 0
        ? parsed.faqs
        : defaults.faqs,
    users: Array.isArray(parsed.users) ? parsed.users : [],
    addresses: Array.isArray(parsed.addresses) ? parsed.addresses : [],
    carts: parsed.carts && typeof parsed.carts === 'object' ? parsed.carts : {},
    wishlists: parsed.wishlists && typeof parsed.wishlists === 'object' ? parsed.wishlists : {},
    priceTrackers: Array.isArray(parsed.priceTrackers) ? parsed.priceTrackers : [],
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    payments: Array.isArray(parsed.payments) ? parsed.payments : [],
    trackingEvents: Array.isArray(parsed.trackingEvents) ? parsed.trackingEvents : [],
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    adminLogs: Array.isArray(parsed.adminLogs) ? parsed.adminLogs : [],
    adminConfig:
      parsed.adminConfig && typeof parsed.adminConfig === 'object'
        ? {
            claimedPasscodeHash: parsed.adminConfig.claimedPasscodeHash ?? null,
            claimedEmail: parsed.adminConfig.claimedEmail ?? null,
            claimedAt: parsed.adminConfig.claimedAt ?? null,
          }
        : { claimedPasscodeHash: null, claimedEmail: null, claimedAt: null },
  };
}

function resolveConfinedPath(customPath?: string): string {
  const projectRoot = path.resolve(process.cwd());
  const defaultPath = path.resolve(projectRoot, 'data', 'ssa-store.json');
  if (!customPath) return defaultPath;
  const resolved = path.resolve(customPath);
  const tmpRoot = path.resolve(os.tmpdir());
  if (!resolved.startsWith(projectRoot + path.sep) && !resolved.startsWith(tmpRoot + path.sep)) {
    throw new Error('Store path must reside inside workspace or system temp directory.');
  }
  return resolved;
}

export class SsaRepository {
  private readonly filePath: string;
  private state: PersistedSsaState;
  private mongoSyncQueue: Promise<void> = Promise.resolve();

  constructor(customPath?: string) {
    this.filePath = resolveConfinedPath(customPath);
    this.state = this.load();
  }

  private load(): PersistedSsaState {
    try {
      if (fs.existsSync(this.filePath)) {
        const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf8')) as Partial<PersistedSsaState>;
        const hydrated = hydrateStateWithDefaults(parsed);
        if (parsed.catalogVersion !== CURRENT_CATALOG_VERSION) {
          this.persistFile(hydrated);
        }
        return hydrated;
      }
    } catch {
      // Recover with fresh seed state
    }
    const fresh = createInitialState();
    this.persistFile(fresh);
    return fresh;
  }

  async initFromDatabase(): Promise<void> {
    if (mongoose.connection.readyState !== 1) return;
    try {
      const doc = await SsaSnapshotModel.findOne({ key: 'primary' }).lean<{ payload?: Partial<PersistedSsaState> } | null>();
      if (doc?.payload && typeof doc.payload === 'object') {
        this.state = hydrateStateWithDefaults(doc.payload);
        this.persistFile(this.state);
      } else {
        await this.syncToMongo(this.state);
      }
    } catch {
      // Keep local snapshot if Atlas read fails transiently
    }
  }

  private persistFile(data: PersistedSsaState): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmp = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }

  private async syncToMongo(snapshot: PersistedSsaState): Promise<void> {
    if (mongoose.connection.readyState !== 1) return;
    try {
      await SsaSnapshotModel.findOneAndUpdate(
        { key: 'primary' },
        { key: 'primary', payload: snapshot },
        { upsert: true, new: true },
      );

      // Mirror key collections so MongoDB Atlas collections stay directly queryable
      if (snapshot.users.length > 0) {
        await UserModel.bulkWrite(
          snapshot.users.map((u) => ({
            updateOne: {
              filter: { externalId: u.id },
              update: {
                $set: {
                  externalId: u.id,
                  name: u.name,
                  email: u.email,
                  username: u.username,
                  phone: u.phone ?? '',
                  passwordHash: u.passwordHash,
                  country: u.country,
                  preferredCurrency: u.preferredCurrency,
                  role: u.role,
                  emailVerified: u.emailVerified,
                },
              },
              upsert: true,
            },
          })),
        );
      }

      if (snapshot.addresses.length > 0) {
        await AddressModel.bulkWrite(
          snapshot.addresses.map((a) => ({
            updateOne: {
              filter: { externalId: a.id },
              update: {
                $set: {
                  externalId: a.id,
                  userId: a.userId,
                  fullName: a.fullName,
                  phone: a.phone,
                  street: a.street,
                  city: a.city,
                  state: a.state,
                  postalCode: a.postalCode,
                  country: a.country,
                  addressType: a.addressType,
                  isDefault: a.isDefault,
                },
              },
              upsert: true,
            },
          })),
        );
      }

      if (snapshot.orders.length > 0) {
        await OrderModel.bulkWrite(
          snapshot.orders.map((o) => ({
            updateOne: {
              filter: { externalId: o.id },
              update: {
                $set: {
                  externalId: o.id,
                  userId: o.userId,
                  marketplaceId: o.marketplaceId,
                  marketplaceName: o.marketplaceName,
                  orderReference: o.orderReference,
                  idempotencyKey: o.idempotencyKey,
                  items: o.items,
                  subtotal: o.subtotal,
                  shippingCost: o.shippingCost,
                  codFee: o.codFee ?? 0,
                  taxAmount: o.taxAmount,
                  couponDiscount: o.couponDiscount,
                  couponCode: o.couponCode,
                  totalAmount: o.totalAmount,
                  currency: o.currency,
                  checkoutMode: o.checkoutMode,
                  paymentMethod: o.paymentMethod,
                  paymentId: o.paymentId,
                  paymentStatus: o.paymentStatus,
                  orderStatus: o.orderStatus,
                  trackingNumber: o.trackingNumber,
                  courier: o.courier,
                  courierTrackingUrl: o.courierTrackingUrl,
                  deliveryAddress: o.deliveryAddress,
                  estimatedDelivery: o.estimatedDelivery,
                  cancelReason: o.cancelReason,
                  returnReason: o.returnReason,
                },
              },
              upsert: true,
            },
          })),
        );
      }

      if (snapshot.payments.length > 0) {
        await PaymentModel.bulkWrite(
          snapshot.payments.map((p) => ({
            updateOne: {
              filter: { externalId: p.id },
              update: {
                $set: {
                  externalId: p.id,
                  userId: p.userId,
                  orderId: p.orderId,
                  provider: p.provider,
                  paymentReference: p.paymentReference,
                  gatewayOrderId: p.gatewayOrderId,
                  method: p.method,
                  upiApp: p.upiApp,
                  cardNetwork: p.cardNetwork,
                  amount: p.amount,
                  currency: p.currency,
                  status: p.status,
                },
              },
              upsert: true,
            },
          })),
        );
      }
      if (snapshot.reviews.length > 0) {
        await ReviewModel.bulkWrite(
          snapshot.reviews.map((r) => ({
            updateOne: {
              filter: { externalId: r.id },
              update: {
                $set: {
                  externalId: r.id,
                  userId: r.userId,
                  username: r.username,
                  productId: r.productId,
                  rating: r.rating,
                  title: r.title,
                  comment: r.comment,
                  images: r.images,
                  helpfulUsers: r.helpfulUsers,
                  verifiedPurchase: r.verifiedPurchase,
                },
              },
              upsert: true,
            },
          })),
        );
      }
    } catch {
      // Do not crash request loop on transient Atlas sync failure
    }
  }

  getData(): PersistedSsaState {
    return this.state;
  }

  save(): void {
    this.persistFile(this.state);
    if (mongoose.connection.readyState === 1) {
      const snapshotCopy = structuredClone(this.state);
      this.mongoSyncQueue = this.mongoSyncQueue.then(() => this.syncToMongo(snapshotCopy));
    }
  }
}
