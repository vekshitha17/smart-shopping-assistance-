export type CurrencyCode =
  | 'INR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'AED'
  | 'CAD'
  | 'AUD'
  | 'SGD'
  | 'JPY';

export interface CountryOption {
  code: string;
  name: string;
  defaultCurrency: CurrencyCode;
}

export interface CurrencyRates {
  base: 'INR';
  rates: Record<CurrencyCode, number>;
  source: 'live-api' | 'cached-reference';
  lastUpdated: string;
}

export interface CategoryDef {
  id: string;
  name: string;
  slug: string;
  description: string;
  accentBg: string;
  subcategories: string[];
}

export interface Marketplace {
  id: string;
  name: string;
  country: string;
  website: string;
  integrationType: 'official-api' | 'affiliate-feed' | 'authorized-manual';
  supportedCurrencies: CurrencyCode[];
  checkoutMode: 'external-redirect' | 'partner-api';
  active: boolean;
}

export interface ProductVariant {
  id: string;
  label: string;
  color?: string;
  size?: string;
  storage?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  modelNumber: string;
  category: string;
  subcategory: string;
  description: string;
  specifications: Record<string, string>;
  images: string[];
  identifiers: {
    sku: string;
    ean?: string;
  };
  variants: ProductVariant[];
  trending?: boolean;
  dataSource?: 'demo_catalog' | 'verified_partner';
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
}

export interface ReviewImage {
  url: string;
  publicId?: string;
  mimeType: string;
  sizeBytes: number;
  storageProvider: 'cloudinary' | 'local_uploads';
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  username: string;
  rating: number; // 1..5
  title: string;
  comment: string;
  images: ReviewImage[];
  helpfulUsers: string[];
  helpfulCount: number;
  verifiedPurchase: boolean;
  isOwner?: boolean;
  hasMarkedHelpful?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewGalleryPhoto {
  url: string;
  reviewId: string;
  username: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductReviewSummary {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<'5' | '4' | '3' | '2' | '1', number>;
  photoReviewCount: number;
  allReviewPhotos: ReviewGalleryPhoto[];
}

export interface ProductListing {
  id: string;
  productId: string;
  marketplaceId: string;
  marketplaceName?: string;
  marketplaceCountry?: string;
  seller: string;
  sellerReliabilityScore: number; // 1..5
  variantLabel: string;
  price: number;
  originalPrice: number;
  currency: CurrencyCode;
  shippingCost: number;
  taxAmount: number | null; // null if unknown/import estimate
  taxNote: string;
  availability: 'in_stock' | 'limited' | 'out_of_stock';
  deliveryEstimateDays: number;
  deliveryLabel: string;
  returnPolicyDays: number;
  rating: number;
  reviewCount: number;
  warranty: string;
  productUrl: string;
  imageUrl: string;
  lastUpdated: string;
  verificationStatus: 'verified' | 'manual_verified' | 'unverified';
  dataSource?: 'demo_catalog' | 'verified_partner';
  codEligible?: boolean;
  codFee?: number;
  codRestrictionReason?: string;
}

export interface PriceHistoryPoint {
  id: string;
  productId: string;
  marketplaceId: string;
  price: number;
  currency: CurrencyCode;
  recordedAt: string;
}

export interface EnrichedListing extends ProductListing {
  convertedPrice: number;
  convertedOriginalPrice: number;
  convertedShipping: number;
  convertedTax: number;
  convertedTotal: number;
  targetCurrency: CurrencyCode;
  discountPct: number;
  isInternational: boolean;
  landedCostEstimate: boolean;
  landedCostNote: string;
  variantWarning: string | null;
  valueScore: number;
}

export interface ListingRecommendation {
  listingId: string;
  marketplaceName: string;
  reason: string;
}

export interface ProductComparisonAnalysis {
  product: Product;
  targetCurrency: CurrencyCode;
  selectedCountry: string;
  listings: EnrichedListing[];
  lowestVerifiedTotal: ListingRecommendation | null;
  bestOverallValue: ListingRecommendation | null;
  bestRated: ListingRecommendation | null;
  bestDelivery: ListingRecommendation | null;
  biggestVerifiedDiscount: ListingRecommendation | null;
  hasVariantWarnings: boolean;
  priceHistory: PriceHistoryPoint[];
}

export interface CatalogProductSummary extends Product {
  lowestPriceInr: number;
  highestOriginalInr: number;
  maxDiscountPct: number;
  averageRating: number;
  totalReviews: number;
  listingCount: number;
  inStockCount: number;
  bestMarketplaceName: string;
  bestListingId: string;
}

export interface BrandSummary {
  name: string;
  slug: string;
  productCount: number;
  categories: string[];
  subcategories: string[];
  minPriceInr: number;
  maxPriceInr: number;
  averageRating: number;
  sampleImage: string;
  primaryCategory: string;
}

export interface CatalogQualityReport {
  totalProducts: number;
  distinctBrands: number;
  totalListings?: number;
  duplicateSkuCount: number;
  missingImageCount: number;
  crossCategoryImageMismatches: number;
  duplicateImageUrlCount?: number;
  categoryBreakdown: Record<string, number>;
  categoryCounts?: Record<string, number>;
  verifiedAt: string;
}


export interface UserPublic {
  id: string;
  name: string;
  email: string;
  username: string;
  phone?: string;
  country: string;
  preferredCurrency: CurrencyCode;
  role: 'user' | 'admin';
  emailVerified: boolean;
  createdAt: string;
}

export type AddressType = 'Home' | 'Work' | 'Other';

export interface AddressRecord {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressType: AddressType;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  listingId: string;
  quantity: number;
  selectedVariant: string;
  selected?: boolean;
  addedAt: string;
  product?: Product;
  listing?: ProductListing;
  marketplace?: Marketplace;
}

export interface Coupon {
  id: string;
  code: string;
  marketplaceId: string;
  marketplaceName?: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  currency: CurrencyCode;
  minimumOrder: number;
  maximumDiscount: number;
  applicableCategories: string[];
  paymentConditions: string;
  expiryDate: string;
  terms: string;
  verificationStatus: 'verified' | 'unverified';
  offerType: 'coupon' | 'bank' | 'cashback' | 'festival' | 'free-delivery' | 'first-order';
}

export interface PriceTrackerItem {
  id: string;
  userId: string;
  productId: string;
  listingId?: string;
  targetPrice: number;
  currency: CurrencyCode;
  active: boolean;
  createdAt: string;
  product?: Product;
  currentBestPrice?: number;
  bestMarketplaceName?: string;
  bestProductUrl?: string;
  triggered: boolean;
}

export type PaymentMethodType = 'upi' | 'card' | 'cod';
export type UpiAppType = 'gpay' | 'phonepe' | 'paytm' | 'other_upi';
export type CardNetworkType = 'visa' | 'mastercard' | 'rupay' | 'other_card';

export type PaymentTransactionStatus =
  | 'created'
  | 'pending_collection'
  | 'pending_gateway_confirmation'
  | 'external_marketplace_checkout'
  | 'paid'
  | 'failed'
  | 'refunded';

export interface PaymentRecord {
  id: string;
  userId: string;
  orderId: string;
  provider: 'razorpay' | 'cod' | 'external_marketplace';
  paymentReference: string;
  gatewayOrderId?: string;
  method: PaymentMethodType;
  upiApp?: UpiAppType;
  cardNetwork?: CardNetworkType;
  amount: number;
  currency: CurrencyCode;
  status: PaymentTransactionStatus;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | 'redirected_to_marketplace'
  | 'pending_payment'
  | 'order_placed'
  | 'order_confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned'
  | 'refund_initiated'
  | 'refunded'
  | 'delivery_failed';

export interface TrackingEvent {
  id: string;
  orderId: string;
  status: OrderStatus;
  location: string;
  description: string;
  eventDate: string;
  source: 'marketplace_api' | 'courier_webhook' | 'manual_customer_entry' | 'system_checkout';
}

export interface OrderRecord {
  id: string;
  userId: string;
  marketplaceId: string;
  marketplaceName: string;
  orderReference: string;
  idempotencyKey?: string;
  items: Array<{
    productId: string;
    productName: string;
    brand?: string;
    seller?: string;
    imageUrl: string;
    variant: string;
    quantity: number;
    unitPrice: number;
    currency: CurrencyCode;
    officialUrl: string;
  }>;
  subtotal: number;
  shippingCost: number;
  codFee?: number;
  taxAmount: number;
  couponDiscount: number;
  couponCode?: string;
  totalAmount: number;
  currency: CurrencyCode;
  checkoutMode: 'external_marketplace_redirect' | 'authorized_partner_checkout' | 'cod_confirmed' | 'gateway_checkout';
  paymentMethod: PaymentMethodType;
  paymentId?: string;
  upiApp?: UpiAppType;
  cardNetwork?: CardNetworkType;
  paymentStatus:
    | 'handled_by_marketplace'
    | 'pending_external_confirmation'
    | 'pending_collection'
    | 'pending_gateway_confirmation'
    | 'paid'
    | 'failed'
    | 'refunded';
  orderStatus: OrderStatus;
  trackingNumber: string;
  courier: string;
  courierTrackingUrl?: string;
  deliveryAddress: {
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    addressType?: AddressType;
  };
  estimatedDelivery: string;
  cancelReason?: string;
  returnReason?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'price_drop' | 'coupon' | 'order' | 'support' | 'security';
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string | null;
  ticketNumber: string;
  customerName: string;
  email: string;
  category: string;
  orderId?: string;
  subject: string;
  message: string;
  attachmentName?: string;
  status: 'open' | 'in_progress' | 'resolved';
  adminResponse?: string;
  createdAt: string;
}

export interface HelpFaq {
  id: string;
  section: string;
  question: string;
  answer: string;
}

export interface AdminLogItem {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
}

export interface AdminStatus {
  configuredViaEnv: boolean;
  claimed: boolean;
  requiresSetup: boolean;
}

export interface PaymentGatewayStatus {
  razorpayConfigured: boolean;
  razorpayKeyId: string | null;
  supportedMethods: PaymentMethodType[];
  mode: 'razorpay_configured' | 'cod_and_external_marketplace';
}
