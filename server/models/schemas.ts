import mongoose, { Schema } from 'mongoose';

const UserSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    username: { type: String, required: true, unique: true, lowercase: true, index: true },
    phone: { type: String, default: '' },
    passwordHash: { type: String, required: true },
    country: { type: String, default: 'IN' },
    preferredCurrency: { type: String, default: 'INR' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    emailVerified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const AddressSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    userId: { type: String, required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, default: 'IN' },
    addressType: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    accentBg: { type: String, default: '#F2EFFF' },
    subcategories: [{ type: String }],
  },
  { timestamps: true },
);

const BrandSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    categories: [{ type: String }],
    productCount: { type: Number, default: 0 },
    sampleImage: { type: String, default: '' },
  },
  { timestamps: true },
);

const ProductSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    name: { type: String, required: true },
    brand: { type: String, required: true, index: true },
    modelNumber: { type: String, required: true, index: true },
    category: { type: String, required: true, index: true },
    subcategory: { type: String, required: true, index: true },
    description: { type: String, required: true },
    specifications: { type: Map, of: String, default: {} },
    images: [{ type: String }],
    identifiers: {
      sku: { type: String, required: true, unique: true, index: true },
      ean: { type: String },
    },
    variants: [
      {
        id: String,
        label: String,
        color: String,
        size: String,
        storage: String,
      },
    ],
    trending: { type: Boolean, default: false, index: true },
    dataSource: { type: String, enum: ['demo_catalog', 'verified_partner'], default: 'demo_catalog' },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

ProductSchema.index({ name: 'text', brand: 'text', modelNumber: 'text', category: 'text', subcategory: 'text', description: 'text' });
ProductSchema.index({ category: 1, subcategory: 1, brand: 1 });


const MarketplaceSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    country: { type: String, required: true, index: true },
    website: { type: String, required: true },
    integrationType: {
      type: String,
      enum: ['official-api', 'affiliate-feed', 'authorized-manual'],
      default: 'authorized-manual',
    },
    supportedCurrencies: [{ type: String }],
    checkoutMode: {
      type: String,
      enum: ['external-redirect', 'partner-api'],
      default: 'external-redirect',
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const ProductListingSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    productId: { type: String, required: true, index: true },
    marketplaceId: { type: String, required: true, index: true },
    seller: { type: String, required: true },
    sellerReliabilityScore: { type: Number, default: 4.5 },
    variantLabel: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    currency: { type: String, required: true, default: 'INR' },
    shippingCost: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    taxNote: { type: String, default: '' },
    availability: { type: String, enum: ['in_stock', 'limited', 'out_of_stock'], default: 'in_stock' },
    deliveryEstimateDays: { type: Number, default: 3 },
    deliveryLabel: { type: String, default: '2-4 business days' },
    returnPolicyDays: { type: Number, default: 10 },
    rating: { type: Number, default: 4.5 },
    reviewCount: { type: Number, default: 0 },
    warranty: { type: String, default: '1 year' },
    productUrl: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    lastUpdated: { type: Date, default: Date.now },
    verificationStatus: {
      type: String,
      enum: ['verified', 'manual_verified', 'unverified'],
      default: 'manual_verified',
    },
    dataSource: { type: String, enum: ['demo_catalog', 'verified_partner'], default: 'demo_catalog' },
    codEligible: { type: Boolean, default: true },
    codFee: { type: Number, default: 0 },
    codRestrictionReason: { type: String, default: '' },
  },
  { timestamps: true },
);

const PriceHistorySchema = new Schema(
  {
    productId: { type: String, required: true, index: true },
    marketplaceId: { type: String, required: true },
    price: { type: Number, required: true },
    currency: { type: String, required: true },
    recordedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false },
);

const CartSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    items: [
      {
        id: String,
        productId: String,
        listingId: String,
        quantity: { type: Number, min: 1, default: 1 },
        selectedVariant: String,
        selected: { type: Boolean, default: true },
        addedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

const WishlistSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    productIds: [{ type: String }],
  },
  { timestamps: true },
);

const PriceTrackerSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    productId: { type: String, required: true, index: true },
    listingId: { type: String },
    targetPrice: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, uppercase: true, index: true },
    marketplaceId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    discountType: { type: String, enum: ['percentage', 'flat'], default: 'percentage' },
    discountValue: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    minimumOrder: { type: Number, default: 0 },
    maximumDiscount: { type: Number, default: 0 },
    applicableCategories: [{ type: String }],
    paymentConditions: { type: String, default: '' },
    expiryDate: { type: Date, required: true },
    terms: { type: String, default: '' },
    verificationStatus: { type: String, enum: ['verified', 'unverified'], default: 'verified' },
    offerType: { type: String, default: 'coupon' },
  },
  { timestamps: true },
);

const OrderSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    userId: { type: String, required: true, index: true },
    marketplaceId: { type: String, required: true },
    marketplaceName: { type: String, required: true },
    orderReference: { type: String, required: true, index: true },
    idempotencyKey: { type: String, index: true },
    items: [
      {
        productId: String,
        productName: String,
        brand: String,
        seller: String,
        imageUrl: String,
        variant: String,
        quantity: Number,
        unitPrice: Number,
        currency: String,
        officialUrl: String,
      },
    ],
    subtotal: Number,
    shippingCost: Number,
    codFee: { type: Number, default: 0 },
    taxAmount: Number,
    couponDiscount: Number,
    couponCode: String,
    totalAmount: Number,
    currency: String,
    checkoutMode: String,
    paymentMethod: { type: String, enum: ['upi', 'card', 'cod'], default: 'cod' },
    paymentId: String,
    paymentStatus: String,
    orderStatus: String,
    trackingNumber: String,
    courier: String,
    courierTrackingUrl: String,
    deliveryAddress: {
      fullName: String,
      phone: String,
      line1: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
      addressType: String,
    },
    estimatedDelivery: String,
    cancelReason: String,
    returnReason: String,
  },
  { timestamps: true },
);

// Payment schema NEVER stores raw card numbers, CVV, UPI PINs, or banking credentials
const PaymentSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    userId: { type: String, required: true, index: true },
    orderId: { type: String, required: true, index: true },
    provider: { type: String, enum: ['razorpay', 'cod', 'external_marketplace'], required: true },
    paymentReference: { type: String, required: true, index: true },
    gatewayOrderId: { type: String },
    method: { type: String, enum: ['upi', 'card', 'cod'], required: true },
    upiApp: { type: String },
    cardNetwork: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, required: true, default: 'INR' },
    status: {
      type: String,
      enum: [
        'created',
        'pending_collection',
        'pending_gateway_confirmation',
        'external_marketplace_checkout',
        'paid',
        'failed',
        'refunded',
      ],
      required: true,
    },
  },
  { timestamps: true },
);

const TrackingEventSchema = new Schema(
  {
    orderId: { type: String, required: true, index: true },
    status: { type: String, required: true },
    location: { type: String, default: '' },
    description: { type: String, required: true },
    eventDate: { type: Date, default: Date.now },
    source: {
      type: String,
      enum: ['marketplace_api', 'courier_webhook', 'manual_customer_entry', 'system_checkout'],
      default: 'manual_customer_entry',
    },
  },
  { timestamps: false },
);

const NotificationSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, default: 'price_drop' },
    link: { type: String },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const SearchHistorySchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    query: { type: String, required: true, trim: true },
    searchedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false },
);

const RecentlyViewedSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    productId: { type: String, required: true, index: true },
    viewedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false },
);

const SupportTicketSchema = new Schema(
  {
    userId: { type: String, default: null, index: true },
    ticketNumber: { type: String, required: true, unique: true },
    customerName: { type: String, required: true },
    email: { type: String, required: true },
    category: { type: String, required: true },
    orderId: { type: String },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    attachmentName: { type: String },
    status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' },
    adminResponse: { type: String },
  },
  { timestamps: true },
);

const AdminLogSchema = new Schema(
  {
    adminId: { type: String, required: true },
    adminEmail: { type: String, required: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, required: true },
  },
  { timestamps: true },
);

const ReviewSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    userId: { type: String, required: true, index: true },
    username: { type: String, required: true, trim: true },
    productId: { type: String, required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    comment: { type: String, required: true, trim: true, maxlength: 2000 },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
        mimeType: { type: String, required: true },
        sizeBytes: { type: Number, required: true },
        storageProvider: { type: String, enum: ['cloudinary', 'local_uploads'], default: 'local_uploads' },
      },
    ],
    helpfulUsers: [{ type: String }],
    verifiedPurchase: { type: Boolean, default: false },
  },
  { timestamps: true },
);

ReviewSchema.index({ userId: 1, productId: 1 }, { unique: true });

// Atomic MongoDB state snapshot document used to guarantee full persistence across restarts when MONGODB_URI is set
const SsaSnapshotSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'primary' },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
export const AddressModel = mongoose.models.Address || mongoose.model('Address', AddressSchema);
export const CategoryModel = mongoose.models.Category || mongoose.model('Category', CategorySchema);
export const BrandModel = mongoose.models.Brand || mongoose.model('Brand', BrandSchema);
export const ProductModel = mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const MarketplaceModel = mongoose.models.Marketplace || mongoose.model('Marketplace', MarketplaceSchema);
export const ProductListingModel = mongoose.models.ProductListing || mongoose.model('ProductListing', ProductListingSchema);
export const PriceHistoryModel = mongoose.models.PriceHistory || mongoose.model('PriceHistory', PriceHistorySchema);
export const CartModel = mongoose.models.Cart || mongoose.model('Cart', CartSchema);
export const WishlistModel = mongoose.models.Wishlist || mongoose.model('Wishlist', WishlistSchema);
export const PriceTrackerModel = mongoose.models.PriceTracker || mongoose.model('PriceTracker', PriceTrackerSchema);
export const CouponModel = mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema);
export const OrderModel = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const PaymentModel = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
export const TrackingEventModel = mongoose.models.TrackingEvent || mongoose.model('TrackingEvent', TrackingEventSchema);
export const NotificationModel = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
export const SearchHistoryModel = mongoose.models.SearchHistory || mongoose.model('SearchHistory', SearchHistorySchema);
export const RecentlyViewedModel = mongoose.models.RecentlyViewed || mongoose.model('RecentlyViewed', RecentlyViewedSchema);
export const SupportTicketModel = mongoose.models.SupportTicket || mongoose.model('SupportTicket', SupportTicketSchema);
export const AdminLogModel = mongoose.models.AdminLog || mongoose.model('AdminLog', AdminLogSchema);
export const ReviewModel = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
export const SsaSnapshotModel = mongoose.models.SsaSnapshot || mongoose.model('SsaSnapshot', SsaSnapshotSchema);
