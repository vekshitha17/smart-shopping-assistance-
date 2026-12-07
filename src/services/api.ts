import axios from 'axios';
import type {
  AddressRecord,
  AddressType,
  AdminLogItem,
  AdminStatus,
  BrandSummary,
  CardNetworkType,
  CartItem,
  CatalogProductSummary,
  CatalogQualityReport,
  CategoryDef,
  Coupon,
  CurrencyCode,
  CurrencyRates,
  HelpFaq,
  Marketplace,
  NotificationItem,
  OrderRecord,
  OrderStatus,
  PaymentGatewayStatus,
  PaymentMethodType,
  PaymentRecord,
  PriceTrackerItem,
  ProductComparisonAnalysis,
  ProductListing,
  ProductReview,
  ProductReviewSummary,
  ReviewImage,
  SupportTicket,
  TrackingEvent,
  UpiAppType,
  UserPublic,
} from '../types/ssa';

let inMemoryAuthToken: string | null = null;

export function setApiToken(token: string | null) {
  inMemoryAuthToken = token;
}

export function getApiToken(): string | null {
  return inMemoryAuthToken;
}

export const http = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  timeout: 30000,
});

http.interceptors.request.use((config) => {
  if (inMemoryAuthToken) {
    config.headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }
  config.headers['X-Requested-With'] = 'XMLHttpRequest';
  return config;
});

export function extractApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; message?: string } | undefined;
    if (data?.error) return data.error;
    if (data?.message) return data.message;
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'Something went wrong. Please try again.';
}

export interface CheckoutPayload {
  idempotencyKey?: string;
  marketplaceId?: string;
  selectedItemIds?: string[];
  addressId?: string;
  deliveryAddress?: {
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    addressType?: AddressType;
  };
  paymentMethod: PaymentMethodType;
  upiApp?: UpiAppType;
  cardNetwork?: CardNetworkType;
  couponCode?: string;
  externalOrderReference?: string;
}

export interface CheckoutResponse {
  order: OrderRecord;
  payment: PaymentRecord | null;
  deduplicated?: boolean;
  gatewayCheckout?: {
    provider: 'razorpay';
    keyId: string;
    gatewayOrderId: string;
    amountMinor: number;
    currency: CurrencyCode;
    method: PaymentMethodType;
  } | null;
  externalCheckoutUrls: Array<{ productName: string; url: string }>;
  disclaimer: string;
}

export const ssaApi = {
  async health() {
    const { data } = await http.get<{
      status: string;
      app: string;
      database: { configured: boolean; connected: boolean; mode: string; label: string };
      geminiConfigured: boolean;
      adminConfiguredViaEnv: boolean;
      razorpayConfigured: boolean;
      currencyRateSource: string;
      products: number;
      brands?: number;
      marketplaces: number;
    }>('/health');
    return data;
  },

  // Auth
  async register(payload: {
    name: string;
    email: string;
    username: string;
    phone?: string;
    password: string;
    country: string;
    preferredCurrency: CurrencyCode;
  }) {
    const { data } = await http.post<{ token: string; user: UserPublic }>('/auth/register', payload);
    return data;
  },

  async login(payload: { identifier: string; password: string; rememberMe?: boolean }) {
    const { data } = await http.post<{ token: string; user: UserPublic }>('/auth/login', payload);
    return data;
  },

  async logout() {
    const { data } = await http.post<{ ok: boolean }>('/auth/logout');
    return data;
  },

  async session() {
    const { data } = await http.get<{
      authenticated: boolean;
      token?: string;
      user: UserPublic | null;
    }>('/auth/session');
    return data;
  },

  async me() {
    const { data } = await http.get<{
      token?: string;
      user: UserPublic;
      recentSearches?: string[];
      recentlyViewedIds?: string[];
    }>('/auth/me');
    return data;
  },

  async updateProfile(payload: {
    name?: string;
    phone?: string;
    country?: string;
    preferredCurrency?: CurrencyCode;
  }) {
    const { data } = await http.put<{ user: UserPublic }>('/auth/profile', payload);
    return data;
  },

  async forgotPassword(email: string) {
    const { data } = await http.post<{
      ok: boolean;
      message: string;
      emailDeliveryConfigured: boolean;
    }>('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword(payload: { email: string; token: string; newPassword: string }) {
    const { data } = await http.post<{ ok: boolean; message: string }>('/auth/reset-password', payload);
    return data;
  },

  // Saved Addresses
  async getAddresses() {
    const { data } = await http.get<{ addresses: AddressRecord[] }>('/addresses');
    return data;
  },

  async createAddress(payload: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    addressType: AddressType;
    isDefault?: boolean;
  }) {
    const { data } = await http.post<{ address: AddressRecord; addresses: AddressRecord[] }>(
      '/addresses',
      payload,
    );
    return data;
  },

  async updateAddress(
    id: string,
    payload: Partial<{
      fullName: string;
      phone: string;
      street: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      addressType: AddressType;
      isDefault: boolean;
    }>,
  ) {
    const { data } = await http.put<{ address: AddressRecord; addresses: AddressRecord[] }>(
      `/addresses/${encodeURIComponent(id)}`,
      payload,
    );
    return data;
  },

  async deleteAddress(id: string) {
    const { data } = await http.delete<{ ok: boolean; addresses: AddressRecord[] }>(
      `/addresses/${encodeURIComponent(id)}`,
    );
    return data;
  },

  // Currency
  async getCurrencyRates() {
    const { data } = await http.get<CurrencyRates>('/currency/rates');
    return data;
  },

  // Categories & Products
  async getCategories() {
    const { data } = await http.get<{ categories: CategoryDef[]; marketplaces: Marketplace[] }>(
      '/products/categories',
    );
    return data;
  },

  async listProducts(params?: {
    q?: string;
    category?: string;
    subcategory?: string;
    brand?: string;
    brands?: string;
    marketplace?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    minDiscount?: number;
    inStock?: boolean;
    trending?: boolean;
    sort?: string;
    page?: number;
    limit?: number | 'all';
  }) {
    const { data } = await http.get<{
      products: CatalogProductSummary[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
      brands: string[];
      categoryCounts: Record<string, number>;
    }>('/products', { params });
    return data;
  },

  async listBrands(params?: {
    q?: string;
    category?: string;
    letter?: string;
    sort?: 'products_desc' | 'name_asc' | 'rating_desc';
  }) {
    const { data } = await http.get<{
      brands: BrandSummary[];
      total: number;
      totalCatalogBrands: number;
      totalProducts: number;
    }>('/brands', { params });
    return data;
  },

  async getBrandDetail(
    slug: string,
    params?: {
      category?: string;
      minPrice?: number;
      maxPrice?: number;
      sort?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const { data } = await http.get<{
      brand: BrandSummary;
      products: CatalogProductSummary[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
      categories: string[];
    }>(`/brands/${encodeURIComponent(slug)}`, { params });
    return data;
  },

  async searchProducts(q: string, limit?: number) {
    const { data } = await http.get<{
      query: string;
      products: CatalogProductSummary[];
      totalMatches?: number;
      suggestions: Array<{
        id: string;
        name: string;
        brand: string;
        category: string;
        lowestPriceInr: number;
      }>;
      popularSearches: string[];
    }>('/products/search', { params: { q, ...(limit ? { limit } : {}) } });
    return data;
  },

  async getProductDetail(id: string, currency: CurrencyCode, country: string) {
    const { data } = await http.get<{
      product: CatalogProductSummary;
      analysis: ProductComparisonAnalysis;
      rates: CurrencyRates;
    }>(`/products/${encodeURIComponent(id)}`, { params: { currency, country } });
    return data;
  },

  async compareMultiple(productIds: string[], currency: CurrencyCode, country: string) {
    const { data } = await http.post<{
      comparisons: ProductComparisonAnalysis[];
      rates: CurrencyRates;
    }>('/compare', { productIds, currency, country });
    return data;
  },

  // Customer Product Reviews & Photo Uploads
  async getProductReviews(
    productId: string,
    params?: { rating?: string; withPhotos?: boolean; sort?: 'newest' | 'oldest' | 'helpful' },
  ) {
    const { data } = await http.get<{
      reviews: ProductReview[];
      summary: ProductReviewSummary;
      userReview: ProductReview | null;
      storageProvider: 'cloudinary' | 'local_uploads';
    }>(`/products/${encodeURIComponent(productId)}/reviews`, { params });
    return data;
  },

  async uploadReviewImages(files: File[]) {
    const formData = new FormData();
    for (const file of files) {
      formData.append('photos', file);
    }
    const { data } = await http.post<{
      images: ReviewImage[];
      storageProvider: 'cloudinary' | 'local_uploads';
    }>('/reviews/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async createProductReview(
    productId: string,
    payload: { rating: number; title: string; comment: string; images: ReviewImage[] },
  ) {
    const { data } = await http.post<{
      review: ProductReview;
      summary: ProductReviewSummary;
    }>(`/products/${encodeURIComponent(productId)}/reviews`, payload);
    return data;
  },

  async updateProductReview(
    reviewId: string,
    payload: { rating: number; title: string; comment: string; images: ReviewImage[] },
  ) {
    const { data } = await http.put<{
      review: ProductReview;
      summary: ProductReviewSummary;
    }>(`/reviews/${encodeURIComponent(reviewId)}`, payload);
    return data;
  },

  async deleteProductReview(reviewId: string) {
    const { data } = await http.delete<{
      deleted: boolean;
      reviewId: string;
      summary: ProductReviewSummary;
    }>(`/reviews/${encodeURIComponent(reviewId)}`);
    return data;
  },

  async toggleReviewHelpful(reviewId: string) {
    const { data } = await http.post<{
      reviewId: string;
      helpfulCount: number;
      hasMarkedHelpful: boolean;
    }>(`/reviews/${encodeURIComponent(reviewId)}/helpful`);
    return data;
  },

  // Cart
  async getCart() {
    const { data } = await http.get<{ items: CartItem[] }>('/cart');
    return data;
  },

  async addToCart(payload: {
    productId: string;
    listingId?: string;
    quantity?: number;
    selectedVariant?: string;
  }) {
    const { data } = await http.post<{ items: CartItem[] }>('/cart', payload);
    return data;
  },

  async mergeCart(
    items: Array<{
      productId: string;
      listingId?: string;
      quantity?: number;
      selectedVariant?: string;
    }>,
  ) {
    const { data } = await http.post<{ items: CartItem[] }>('/cart/merge', { items });
    return data;
  },

  async updateCartItem(
    itemId: string,
    payload: { quantity?: number; selectedVariant?: string; listingId?: string; selected?: boolean },
  ) {
    const { data } = await http.put<{ items: CartItem[] }>(
      `/cart/${encodeURIComponent(itemId)}`,
      payload,
    );
    return data;
  },

  async removeCartItem(itemId: string) {
    const { data } = await http.delete<{ items: CartItem[] }>(
      `/cart/${encodeURIComponent(itemId)}`,
    );
    return data;
  },

  // Wishlist
  async getWishlist() {
    const { data } = await http.get<{ productIds: string[]; products: CatalogProductSummary[] }>(
      '/wishlist',
    );
    return data;
  },

  async addWishlist(productId: string) {
    const { data } = await http.post<{ productIds: string[] }>('/wishlist', { productId });
    return data;
  },

  async removeWishlist(productId: string) {
    const { data } = await http.delete<{ productIds: string[] }>(
      `/wishlist/${encodeURIComponent(productId)}`,
    );
    return data;
  },

  // Coupons
  async getCoupons(params?: { marketplaceId?: string; category?: string }) {
    const { data } = await http.get<{
      activeCoupons: Array<Coupon & { expired: boolean }>;
      expiredCoupons: Array<Coupon & { expired: boolean }>;
    }>('/coupons', { params });
    return data;
  },

  async validateCoupon(payload: { code: string; subtotal: number; marketplaceId?: string }) {
    const { data } = await http.post<{
      valid: boolean;
      discountAmount: number;
      reason: string;
      coupon?: Coupon;
    }>('/coupons/validate', payload);
    return data;
  },

  // Price Tracking
  async getPriceTrackers() {
    const { data } = await http.get<{ trackers: PriceTrackerItem[] }>('/price-tracking');
    return data;
  },

  async savePriceTracker(payload: {
    productId: string;
    targetPrice: number;
    currency: CurrencyCode;
  }) {
    const { data } = await http.post<{ trackers: PriceTrackerItem[] }>('/price-tracking', payload);
    return data;
  },

  async deletePriceTracker(id: string) {
    const { data } = await http.delete<{ ok: boolean; trackers: PriceTrackerItem[] }>(
      `/price-tracking/${encodeURIComponent(id)}`,
    );
    return data;
  },

  // Payments, Checkout, Orders & Tracking
  async getPaymentConfig() {
    const { data } = await http.get<PaymentGatewayStatus>('/payments/config');
    return data;
  },

  async checkCodEligibility(payload: {
    selectedItemIds?: string[];
    country: string;
    postalCode: string;
  }) {
    const { data } = await http.post<{ eligible: boolean; codFee: number; reason: string }>(
      '/payments/cod-check',
      payload,
    );
    return data;
  },

  async getPayments() {
    const { data } = await http.get<{ payments: PaymentRecord[] }>('/payments');
    return data;
  },

  async verifyRazorpayPayment(payload: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const { data } = await http.post<{ verified: boolean; order: OrderRecord; payment: PaymentRecord }>(
      '/payments/verify',
      payload,
    );
    return data;
  },

  async getOrders() {
    const { data } = await http.get<{ orders: OrderRecord[] }>('/orders');
    return data;
  },

  async getOrderDetail(orderId: string) {
    const { data } = await http.get<{
      order: OrderRecord;
      events: TrackingEvent[];
      payment: PaymentRecord | null;
    }>(`/orders/${encodeURIComponent(orderId)}`);
    return data;
  },

  async getOrderTracking(orderId: string) {
    const { data } = await http.get<{ order: OrderRecord; events: TrackingEvent[] }>(
      `/orders/${encodeURIComponent(orderId)}/tracking`,
    );
    return data;
  },

  async placeCheckoutOrder(payload: CheckoutPayload) {
    const { data } = await http.post<CheckoutResponse>('/orders/checkout', payload);
    return data;
  },

  async checkoutHandoff(payload: CheckoutPayload) {
    const { data } = await http.post<CheckoutResponse>('/orders/checkout', payload);
    return data;
  },

  async cancelOrder(orderId: string, reason?: string) {
    const { data } = await http.post<{ order: OrderRecord; events: TrackingEvent[] }>(
      `/orders/${encodeURIComponent(orderId)}/cancel`,
      { reason },
    );
    return data;
  },

  async requestOrderReturn(orderId: string, reason?: string) {
    const { data } = await http.post<{ order: OrderRecord; events: TrackingEvent[] }>(
      `/orders/${encodeURIComponent(orderId)}/return`,
      { reason },
    );
    return data;
  },

  async addManualTrackingUpdate(
    orderId: string,
    payload: {
      trackingNumber?: string;
      courier?: string;
      status: OrderStatus;
      location?: string;
      description?: string;
    },
  ) {
    const { data } = await http.post<{ order: OrderRecord; events: TrackingEvent[] }>(
      `/orders/${encodeURIComponent(orderId)}/tracking`,
      payload,
    );
    return data;
  },

  // Gemini AI
  async aiChat(message: string, currency: CurrencyCode) {
    const { data } = await http.post<{
      reply: string;
      model: string;
      recommendedProducts: CatalogProductSummary[];
    }>('/ai/chat', { message, currency });
    return data;
  },

  async aiRecommendations(payload: {
    budget: number;
    category: string;
    preference: string;
    currency: CurrencyCode;
  }) {
    const { data } = await http.post<{ reply: string; model: string }>(
      '/ai/recommendations',
      payload,
    );
    return data;
  },

  async aiCompare(productIds: string[], currency: CurrencyCode) {
    const { data } = await http.post<{ reply: string; model: string }>('/ai/compare', {
      productIds,
      currency,
    });
    return data;
  },

  async aiHelp(question: string) {
    const { data } = await http.post<{ reply: string; model: string }>('/ai/help', { question });
    return data;
  },

  // Help & Support
  async getFaqs(params?: { q?: string; section?: string }) {
    const { data } = await http.get<{ faqs: HelpFaq[]; sections: string[] }>('/help/faqs', {
      params,
    });
    return data;
  },

  async createSupportTicket(payload: {
    customerName: string;
    email: string;
    category: string;
    orderId?: string;
    subject: string;
    message: string;
    attachmentName?: string;
  }) {
    const { data } = await http.post<{ ticket: SupportTicket }>('/support/tickets', payload);
    return data;
  },

  async getMySupportTickets() {
    const { data } = await http.get<{ tickets: SupportTicket[] }>('/support/tickets');
    return data;
  },

  // Notifications
  async getNotifications() {
    const { data } = await http.get<{ notifications: NotificationItem[]; unreadCount: number }>(
      '/notifications',
    );
    return data;
  },

  async markNotificationRead(id: string) {
    const { data } = await http.put<{ notification: NotificationItem }>(
      `/notifications/${encodeURIComponent(id)}/read`,
    );
    return data;
  },

  async deleteNotification(id: string) {
    const { data } = await http.delete<{ ok: boolean }>(
      `/notifications/${encodeURIComponent(id)}`,
    );
    return data;
  },

  // Admin
  async getAdminStatus() {
    const { data } = await http.get<AdminStatus>('/admin/status');
    return data;
  },

  async claimAdmin(email: string, passcode: string) {
    const { data } = await http.post<{ token: string; user: UserPublic }>('/admin/claim', {
      email,
      passcode,
    });
    return data;
  },

  async loginAdmin(passcode: string) {
    const { data } = await http.post<{ token: string; user: UserPublic }>('/admin/login', {
      passcode,
    });
    return data;
  },

  async getAdminDashboard() {
    const { data } = await http.get<{
      stats: {
        users: number;
        products: number;
        brands: number;
        listings: number;
        marketplaces: number;
        categories: number;
        activeCoupons: number;
        orders: number;
        payments: number;
        openTickets: number;
        priceAlerts: number;
      };
      integrations: {
        database: { configured: boolean; connected: boolean; mode: string; label: string };
        geminiConfigured: boolean;
        razorpayConfigured: boolean;
        currencySource: string;
        currencyLastUpdated: string;
      };
      qualityReport: CatalogQualityReport;
      brands: string[];
      products: CatalogProductSummary[];
      totalProducts?: number;
      listings: ProductListing[];
      categories: CategoryDef[];
      marketplaces: Marketplace[];
      coupons: Coupon[];
      payments: PaymentRecord[];
      recentLogs: AdminLogItem[];
    }>('/admin/dashboard');
    return data;
  },

  async getAdminProducts(params?: {
    q?: string;
    category?: string;
    brand?: string;
    page?: number;
    limit?: number;
  }) {
    const { data } = await http.get<{
      products: CatalogProductSummary[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>('/admin/products', { params });
    return data;
  },

  async getAdminUsers() {
    const { data } = await http.get<{ users: UserPublic[] }>('/admin/users');
    return data;
  },

  async getAdminOrders() {
    const { data } = await http.get<{ orders: OrderRecord[] }>('/admin/orders');
    return data;
  },

  async updateAdminOrder(
    id: string,
    payload: {
      orderStatus?: OrderStatus;
      paymentStatus?: OrderRecord['paymentStatus'];
      trackingNumber?: string;
      courier?: string;
    },
  ) {
    const { data } = await http.put<{ order: OrderRecord }>(
      `/admin/orders/${encodeURIComponent(id)}`,
      payload,
    );
    return data;
  },

  async getAdminPayments() {
    const { data } = await http.get<{ payments: PaymentRecord[] }>('/admin/payments');
    return data;
  },

  async sendAdminNotification(payload: {
    title: string;
    message: string;
    userId?: string;
    type?: NotificationItem['type'];
  }) {
    const { data } = await http.post<{ sentCount: number }>('/admin/notifications', payload);
    return data;
  },

  async getAdminTickets() {
    const { data } = await http.get<{ tickets: SupportTicket[] }>('/admin/support-tickets');
    return data;
  },

  async updateAdminTicket(
    id: string,
    payload: { status: 'open' | 'in_progress' | 'resolved'; adminResponse?: string },
  ) {
    const { data } = await http.put<{ ticket: SupportTicket }>(
      `/admin/support-tickets/${encodeURIComponent(id)}`,
      payload,
    );
    return data;
  },

  async createAdminCategory(payload: {
    name: string;
    description: string;
    subcategories: string[];
  }) {
    const { data } = await http.post<{ category: CategoryDef }>('/admin/categories', payload);
    return data;
  },

  async createAdminProduct(payload: {
    name: string;
    brand: string;
    modelNumber?: string;
    category: string;
    subcategory?: string;
    description: string;
    price: number;
    originalPrice?: number;
    marketplaceId: string;
    imageUrl?: string;
    trending?: boolean;
  }) {
    const { data } = await http.post<{ product: CatalogProductSummary; listing: ProductListing }>(
      '/admin/products',
      payload,
    );
    return data;
  },

  async updateAdminProduct(
    id: string,
    payload: { name?: string; price?: number; listingId?: string; trending?: boolean },
  ) {
    const { data } = await http.put<{ product: CatalogProductSummary; triggeredNotifications: number }>(
      `/admin/products/${encodeURIComponent(id)}`,
      payload,
    );
    return data;
  },

  async deleteAdminProduct(id: string) {
    const { data } = await http.delete<{ ok: boolean; deletedId: string }>(
      `/admin/products/${encodeURIComponent(id)}`,
    );
    return data;
  },

  async createAdminCoupon(payload: {
    code: string;
    marketplaceId: string;
    title: string;
    description: string;
    discountType: 'percentage' | 'flat';
    discountValue: number;
    minimumOrder: number;
    maximumDiscount: number;
    applicableCategories: string[];
    expiryDate: string;
  }) {
    const { data } = await http.post<{ coupon: Coupon }>('/admin/coupons', payload);
    return data;
  },
};
