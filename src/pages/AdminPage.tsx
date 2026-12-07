import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Database,
  Lock,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type {
  AdminLogItem,
  AdminStatus,
  CatalogProductSummary,
  CatalogQualityReport,
  CategoryDef,
  Coupon,
  Marketplace,
  NotificationItem,
  OrderRecord,
  OrderStatus,
  PaymentRecord,
  ProductListing,
  SupportTicket,
  UserPublic,
} from '../types/ssa';
import { formatMoney } from '../utils/ssaLogic';
import { ProductImage } from '../components/ProductImage';

type AdminTab =
  | 'products'
  | 'categories'
  | 'coupons'
  | 'orders'
  | 'payments'
  | 'users'
  | 'tickets'
  | 'notifications'
  | 'logs';

const ORDER_STATUSES: OrderStatus[] = [
  'pending_payment',
  'redirected_to_marketplace',
  'order_placed',
  'order_confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'return_requested',
  'returned',
  'refund_initiated',
  'refunded',
  'delivery_failed',
];

const PAYMENT_STATUSES: Array<OrderRecord['paymentStatus']> = [
  'pending_collection',
  'pending_gateway_confirmation',
  'pending_external_confirmation',
  'handled_by_marketplace',
  'paid',
  'failed',
  'refunded',
];

export function AdminPage() {
  const { user, applyAuthSession, refreshCatalogMeta, showToast } = useApp();
  const isAdmin = user?.role === 'admin';

  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [claimEmail, setClaimEmail] = useState('admin@smartshopping.local');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('products');
  const [loading, setLoading] = useState(false);

  const [stats, setStats] = useState<{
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
  } | null>(null);

  const [integrations, setIntegrations] = useState<{
    database: { configured: boolean; connected: boolean; mode: string; label: string };
    geminiConfigured: boolean;
    razorpayConfigured: boolean;
    currencySource: string;
    currencyLastUpdated: string;
  } | null>(null);

  const [qualityReport, setQualityReport] = useState<CatalogQualityReport | null>(null);
  const [brands, setBrands] = useState<string[]>([]);
  const [products, setProducts] = useState<CatalogProductSummary[]>([]);
  const [productPage, setProductPage] = useState(1);
  const [productTotalPages, setProductTotalPages] = useState(1);
  const [productTotalCount, setProductTotalCount] = useState(0);
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [listings, setListings] = useState<ProductListing[]>([]);
  const [categories, setCategories] = useState<CategoryDef[]>([]);
  const [marketplaces, setMarketplaces] = useState<Marketplace[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [users, setUsers] = useState<UserPublic[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [logs, setLogs] = useState<AdminLogItem[]>([]);

  // Inline form state
  const [productFilter, setProductFilter] = useState('');
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [orderEdits, setOrderEdits] = useState<
    Record<
      string,
      {
        orderStatus: OrderStatus;
        paymentStatus: OrderRecord['paymentStatus'];
        trackingNumber: string;
        courier: string;
      }
    >
  >({});

  const [newProd, setNewProd] = useState({
    name: '',
    brand: '',
    category: 'Electronics',
    subcategory: 'Smartphones',
    description: '',
    price: '',
    originalPrice: '',
    marketplaceId: 'amazon-in',
    imageUrl: '',
  });
  const [newCat, setNewCat] = useState({ name: '', description: '', subcategories: '' });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    marketplaceId: 'amazon-in',
    title: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'flat',
    discountValue: '10',
    minimumOrder: '1000',
    maximumDiscount: '1500',
    expiryDate: '2027-06-30',
  });
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});
  const [notifForm, setNotifForm] = useState({
    title: '',
    message: '',
    userId: '',
    type: 'order' as NotificationItem['type'],
  });

  useEffect(() => {
    ssaApi
      .getAdminStatus()
      .then(setAdminStatus)
      .catch(() => {});
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [dash, usrRes, ordRes, payRes, tktRes] = await Promise.all([
        ssaApi.getAdminDashboard(),
        ssaApi.getAdminUsers(),
        ssaApi.getAdminOrders(),
        ssaApi.getAdminPayments(),
        ssaApi.getAdminTickets(),
      ]);
      setStats(dash.stats);
      setIntegrations(dash.integrations);
      setQualityReport(dash.qualityReport || null);
      setBrands(dash.brands || []);
      setProducts(dash.products);
      setProductTotalCount(dash.totalProducts ?? dash.stats.products);
      setProductTotalPages(Math.max(1, Math.ceil((dash.totalProducts ?? dash.stats.products) / 25)));
      setListings(dash.listings);
      setCategories(dash.categories);
      setMarketplaces(dash.marketplaces);
      setCoupons(dash.coupons);
      setLogs(dash.recentLogs);
      setUsers(usrRes.users);
      setOrders(ordRes.orders);
      setPayments(payRes.payments);
      setTickets(tktRes.tickets);

      const editMap: typeof orderEdits = {};
      for (const ord of ordRes.orders) {
        editMap[ord.id] = {
          orderStatus: ord.orderStatus,
          paymentStatus: ord.paymentStatus,
          trackingNumber: ord.trackingNumber || '',
          courier: ord.courier || 'Delhivery',
        };
      }
      setOrderEdits(editMap);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showToast]);

  const loadAdminProducts = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await ssaApi.getAdminProducts({
        q: productFilter.trim() || undefined,
        category: productCategoryFilter !== 'All' ? productCategoryFilter : undefined,
        page: productPage,
        limit: 25,
      });
      setProducts(res.products);
      setProductTotalCount(res.total);
      setProductTotalPages(res.totalPages);
    } catch {
      // keep existing products
    }
  }, [isAdmin, productFilter, productCategoryFilter, productPage]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!isAdmin) return;
    const timer = window.setTimeout(() => {
      void loadAdminProducts();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [isAdmin, loadAdminProducts]);

  async function handleAdminAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = adminStatus?.requiresSetup
        ? await ssaApi.claimAdmin(claimEmail.trim(), passcode)
        : await ssaApi.loginAdmin(passcode);
      await applyAuthSession(res.token, res.user);
      setPasscode('');
      const nextStatus = await ssaApi.getAdminStatus();
      setAdminStatus(nextStatus);
      showToast('Administrator access unlocked.', 'success');
    } catch (err) {
      setAuthError(extractApiError(err));
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleUpdatePrice(productId: string) {
    const val = Number(priceEdits[productId]);
    if (!Number.isFinite(val) || val <= 0) {
      showToast('Enter a valid positive INR price.', 'error');
      return;
    }
    try {
      const res = await ssaApi.updateAdminProduct(productId, { price: val });
      showToast(
        res.triggeredNotifications > 0
          ? `Price updated! Triggered ${res.triggeredNotifications} user price-drop alert(s).`
          : 'Listing price updated.',
        'success',
      );
      setPriceEdits((prev) => ({ ...prev, [productId]: '' }));
      await loadDashboard();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    try {
      await ssaApi.createAdminProduct({
        name: newProd.name.trim(),
        brand: newProd.brand.trim(),
        category: newProd.category,
        subcategory: newProd.subcategory.trim() || 'General',
        description: newProd.description.trim(),
        price: Number(newProd.price),
        originalPrice: newProd.originalPrice ? Number(newProd.originalPrice) : undefined,
        marketplaceId: newProd.marketplaceId,
        imageUrl: newProd.imageUrl.trim() || undefined,
      });
      setNewProd({
        name: '',
        brand: '',
        category: 'Electronics',
        subcategory: 'Smartphones',
        description: '',
        price: '',
        originalPrice: '',
        marketplaceId: 'amazon-in',
        imageUrl: '',
      });
      showToast('New product added to catalog.', 'success');
      await Promise.all([loadDashboard(), loadAdminProducts()]);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleDeleteProduct(id: string) {
    try {
      await ssaApi.deleteAdminProduct(id);
      showToast('Product removed.', 'info');
      await Promise.all([loadDashboard(), loadAdminProducts()]);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    try {
      const subs = newCat.subcategories
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await ssaApi.createAdminCategory({
        name: newCat.name.trim(),
        description: newCat.description.trim(),
        subcategories: subs,
      });
      setNewCat({ name: '', description: '', subcategories: '' });
      await Promise.all([loadDashboard(), refreshCatalogMeta()]);
      showToast('Dynamic category added and live across storefront.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    try {
      await ssaApi.createAdminCoupon({
        code: newCoupon.code.trim().toUpperCase(),
        marketplaceId: newCoupon.marketplaceId,
        title: newCoupon.title.trim(),
        description: newCoupon.description.trim(),
        discountType: newCoupon.discountType,
        discountValue: Number(newCoupon.discountValue),
        minimumOrder: Number(newCoupon.minimumOrder),
        maximumDiscount: Number(newCoupon.maximumDiscount),
        applicableCategories: ['Electronics'],
        expiryDate: new Date(newCoupon.expiryDate).toISOString(),
      });
      setNewCoupon({
        code: '',
        marketplaceId: 'amazon-in',
        title: '',
        description: '',
        discountType: 'percentage',
        discountValue: '10',
        minimumOrder: '1000',
        maximumDiscount: '1500',
        expiryDate: '2027-06-30',
      });
      await loadDashboard();
      showToast('Verified coupon created.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleUpdateOrder(orderId: string) {
    const draft = orderEdits[orderId];
    if (!draft) return;
    try {
      await ssaApi.updateAdminOrder(orderId, draft);
      showToast(`Order ${orderId} updated & customer notified.`, 'success');
      await loadDashboard();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleResolveTicket(ticketId: string) {
    try {
      await ssaApi.updateAdminTicket(ticketId, {
        status: 'resolved',
        adminResponse: ticketReplies[ticketId]?.trim() || 'Resolved by support team.',
      });
      await loadDashboard();
      showToast('Support ticket resolved and customer notified.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleSendNotification(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await ssaApi.sendAdminNotification({
        title: notifForm.title.trim(),
        message: notifForm.message.trim(),
        userId: notifForm.userId || undefined,
        type: notifForm.type,
      });
      setNotifForm({ title: '', message: '', userId: '', type: 'order' });
      showToast(`Notification delivered to ${res.sentCount} user(s).`, 'success');
      await loadDashboard();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  if (!isAdmin) {
    return (
      <div className="bg-[#F8F9FC] min-h-[calc(100vh-100px)] py-14 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-[#E7E7F0] p-7 sm:p-8 space-y-6 shadow-xs">
          <div className="text-center space-y-1.5">
            <span className="w-11 h-11 rounded-xl bg-[#F2EFFF] text-[#6254E8] inline-flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </span>
            <h1 className="font-display text-2xl font-semibold text-[#24243A]">
              {adminStatus?.requiresSetup ? 'First-Run Admin Setup' : 'Administrator Sign-In'}
            </h1>
            <p className="text-xs text-[#73758A] leading-relaxed">
              {adminStatus?.requiresSetup
                ? 'Claim initial administrator access by setting a strong passcode (8+ characters). For production, set ADMIN_PASSCODE in environment secrets.'
                : adminStatus?.configuredViaEnv
                  ? 'Enter the ADMIN_PASSCODE configured in environment secrets.'
                  : 'Enter your configured administrator passcode to access the operations console.'}
            </p>
          </div>

          {authError && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminAuth} className="space-y-4">
            {adminStatus?.requiresSetup && (
              <div className="space-y-1">
                <label htmlFor="admin-email" className="text-xs font-medium text-[#24243A]">
                  Admin Contact Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={claimEmail}
                  onChange={(e) => setClaimEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm text-[#24243A]"
                />
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="admin-passcode" className="text-xs font-medium text-[#24243A]">
                Administrator Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={8}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter 8+ character passcode"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm text-[#24243A]"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
            >
              {authLoading
                ? 'Authenticating...'
                : adminStatus?.requiresSetup
                  ? 'Claim Admin Access'
                  : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredProducts = products;

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-[#E7E7F0] p-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Role-Restricted Operations Console
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#24243A] mt-0.5">
              Admin Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] text-xs font-semibold text-[#24243A] hover:border-[#6254E8] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>

        {/* KPI Grid */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { label: 'Products', value: stats.products, bg: 'bg-[#F2EFFF]' },
              { label: 'Brands', value: stats.brands, bg: 'bg-[#EEF4FF]' },
              { label: 'Listings', value: stats.listings, bg: 'bg-white' },
              { label: 'Categories', value: stats.categories, bg: 'bg-white' },
              { label: 'Users', value: stats.users, bg: 'bg-white' },
              { label: 'Orders', value: stats.orders, bg: 'bg-[#F2EFFF]' },
              { label: 'Payments', value: stats.payments, bg: 'bg-[#EEF4FF]' },
              { label: 'Open Tickets', value: stats.openTickets, bg: 'bg-white' },
            ].map((s) => (
              <div key={s.label} className={`rounded-xl border border-[#E7E7F0] ${s.bg} p-3.5`}>
                <div className="font-mono-num text-xl font-semibold text-[#24243A]">{s.value}</div>
                <div className="text-[11px] text-[#73758A] mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Honest Integration Status Strip */}
        {integrations && (
          <div className="rounded-xl border border-[#E7E7F0] bg-white p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#6254E8]" aria-hidden="true" />
              <strong>Database:</strong>
              <span
                className={`px-2 py-0.5 rounded font-mono-num ${
                  integrations.database.connected
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                {integrations.database.label}
              </span>
            </div>
            <div>
              <strong>Razorpay:</strong>{' '}
              <span className="font-mono-num">
                {integrations.razorpayConfigured ? 'Configured' : 'Unconfigured (COD + External Mode)'}
              </span>
            </div>
            <div>
              <strong>Gemini AI:</strong>{' '}
              <span className="font-mono-num">
                {integrations.geminiConfigured ? 'Configured' : 'Missing GEMINI_API_KEY'}
              </span>
            </div>
            <div>
              <strong>FX Rates:</strong>{' '}
              <span className="font-mono-num">{integrations.currencySource}</span>
            </div>
          </div>
        )}

        {/* Catalog Data Quality Audit Card */}
        {qualityReport && (
          <div className="rounded-xl border border-[#E7E7F0] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <h2 className="font-sans text-sm font-semibold text-[#24243A]">
                  Catalog Data Quality &amp; Image Integrity Audit
                </h2>
              </div>
              <span className="font-mono-num text-[11px] font-semibold px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                {qualityReport.crossCategoryImageMismatches === 0 &&
                qualityReport.missingImageCount === 0 &&
                qualityReport.duplicateSkuCount === 0 &&
                (qualityReport.duplicateImageUrlCount ?? 0) === 0
                  ? 'ALL CHECKS PASSED'
                  : 'ISSUES DETECTED'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div className="rounded-lg bg-[#F8F9FC] border border-[#E7E7F0] p-3">
                <div className="font-mono-num text-base font-semibold text-[#24243A]">
                  {qualityReport.totalProducts.toLocaleString()}
                </div>
                <div className="text-[#73758A]">Audited Products</div>
              </div>
              <div className="rounded-lg bg-[#F8F9FC] border border-[#E7E7F0] p-3">
                <div className="font-mono-num text-base font-semibold text-[#24243A]">
                  {qualityReport.distinctBrands}
                </div>
                <div className="text-[#73758A]">Distinct Brands</div>
              </div>
              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
                <div className="font-mono-num text-base font-semibold text-emerald-900">
                  {qualityReport.duplicateSkuCount}
                </div>
                <div className="text-emerald-800">Duplicate SKUs</div>
              </div>
              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
                <div className="font-mono-num text-base font-semibold text-emerald-900">
                  {qualityReport.duplicateImageUrlCount ?? 0}
                </div>
                <div className="text-emerald-800">Duplicate Images</div>
              </div>
              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
                <div className="font-mono-num text-base font-semibold text-emerald-900">
                  {qualityReport.missingImageCount}
                </div>
                <div className="text-emerald-800">Missing Images</div>
              </div>
              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
                <div className="font-mono-num text-base font-semibold text-emerald-900">
                  {qualityReport.crossCategoryImageMismatches}
                </div>
                <div className="text-emerald-800">Category Mismatches</div>
              </div>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#E7E7F0] pb-3">
          {(
            [
              ['products', 'Products & Brands'],
              ['categories', 'Categories'],
              ['coupons', 'Coupons'],
              ['orders', 'Orders'],
              ['payments', 'Payments'],
              ['users', 'Users'],
              ['tickets', 'Support Tickets'],
              ['notifications', 'Notifications'],
              ['logs', 'Audit Logs'],
            ] as Array<[AdminTab, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === key
                  ? 'bg-[#6254E8] text-white'
                  : 'bg-white border border-[#E7E7F0] text-[#24243A] hover:border-[#6254E8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateProduct}
              className="rounded-2xl border border-[#E7E7F0] bg-white p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-semibold text-[#24243A] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#6254E8]" /> Add Catalog Product
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  required
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  placeholder="Product Name"
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs text-[#24243A]"
                />
                <input
                  required
                  value={newProd.brand}
                  onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                  placeholder="Brand"
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs text-[#24243A]"
                />
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs bg-white text-[#24243A]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newProd.marketplaceId}
                  onChange={(e) => setNewProd({ ...newProd, marketplaceId: e.target.value })}
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs bg-white text-[#24243A]"
                >
                  {marketplaces.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="number"
                  min={1}
                  value={newProd.price}
                  onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                  placeholder="Price (INR)"
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num text-[#24243A]"
                />
                <input
                  type="number"
                  min={1}
                  value={newProd.originalPrice}
                  onChange={(e) => setNewProd({ ...newProd, originalPrice: e.target.value })}
                  placeholder="Original MRP (optional)"
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num text-[#24243A]"
                />
                <input
                  required
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  placeholder="Short description (10+ chars)"
                  className="sm:col-span-2 rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs text-[#24243A]"
                />
                <input
                  value={newProd.imageUrl}
                  onChange={(e) => setNewProd({ ...newProd, imageUrl: e.target.value })}
                  placeholder="Optional HTTPS image URL (auto-matched to category if blank)"
                  className="sm:col-span-2 rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs text-[#24243A]"
                />
                {newProd.imageUrl.trim() && (
                  <div className="sm:col-span-2 flex items-center gap-3 text-xs text-[#73758A]">
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#E7E7F0] shrink-0">
                      <ProductImage
                        src={newProd.imageUrl.trim()}
                        alt="Preview"
                        title={newProd.name || 'Preview'}
                        category={newProd.category}
                      />
                    </div>
                    <span>Live image preview</span>
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#6254E8] text-white text-xs font-semibold hover:bg-[#5144D4] cursor-pointer"
              >
                Create Product
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-[#E7E7F0] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#73758A]">
                <strong className="text-[#24243A]">{brands.length} active brands</strong> · Showing{' '}
                <strong className="text-[#24243A]">{filteredProducts.length}</strong> of{' '}
                <strong className="text-[#24243A]">{productTotalCount.toLocaleString()}</strong> products (Page {productPage} of {productTotalPages})
              </div>
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <select
                  aria-label="Filter admin products by category"
                  value={productCategoryFilter}
                  onChange={(e) => {
                    setProductCategoryFilter(e.target.value);
                    setProductPage(1);
                  }}
                  className="rounded-lg border border-[#E7E7F0] px-2.5 py-1.5 text-xs bg-white text-[#24243A]"
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="search"
                  value={productFilter}
                  onChange={(e) => {
                    setProductFilter(e.target.value);
                    setProductPage(1);
                  }}
                  placeholder="Search 1,500+ products, brands..."
                  className="flex-1 sm:w-64 rounded-lg border border-[#E7E7F0] px-3 py-1.5 text-xs text-[#24243A]"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E7E7F0] bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[780px]">
                <thead>
                  <tr className="bg-[#F8F9FC] border-b border-[#E7E7F0] text-[#73758A] uppercase">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Lowest (INR)</th>
                    <th className="py-3 px-3">Update Price (Triggers Alerts)</th>
                    <th className="py-3 px-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E7F0]">
                  {filteredProducts.map((p) => {
                    const primaryListing = listings.find((l) => l.productId === p.id);
                    return (
                      <tr key={p.id}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#E7E7F0] shrink-0">
                              <ProductImage
                                src={p.images[0] || ''}
                                alt={p.name}
                                title={p.name}
                                category={p.category}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-[#24243A] truncate max-w-xs">{p.name}</div>
                              <div className="text-[#73758A]">
                                {p.brand} · {p.listingCount} listings
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[#24243A]">
                          <div>{p.category}</div>
                          <div className="text-[11px] text-[#73758A]">{p.subcategory}</div>
                        </td>
                        <td className="py-3 px-3 font-mono-num font-semibold text-[#24243A]">
                          {formatMoney(p.lowestPriceInr, 'INR')}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1}
                              value={priceEdits[p.id] ?? ''}
                              onChange={(e) =>
                                setPriceEdits((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              placeholder={String(primaryListing?.price ?? p.lowestPriceInr)}
                              className="w-28 rounded border border-[#E7E7F0] px-2 py-1 font-mono-num"
                            />
                            <button
                              type="button"
                              onClick={() => void handleUpdatePrice(p.id)}
                              className="px-2.5 py-1 rounded bg-[#F2EFFF] text-[#6254E8] font-semibold hover:bg-[#E7E2FF] cursor-pointer"
                            >
                              Update
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            aria-label={`Delete ${p.name}`}
                            onClick={() => void handleDeleteProduct(p.id)}
                            className="p-1.5 text-[#73758A] hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {productTotalPages > 1 && (
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="font-mono-num text-[#73758A]">
                  Page {productPage} of {productTotalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={productPage <= 1}
                    onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#E7E7F0] font-medium text-[#24243A] disabled:opacity-45 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={productPage >= productTotalPages}
                    onClick={() => setProductPage((p) => Math.min(productTotalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#E7E7F0] font-medium text-[#24243A] disabled:opacity-45 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateCategory}
              className="lg:col-span-5 rounded-2xl border border-[#E7E7F0] bg-white p-6 space-y-3 h-fit"
            >
              <h2 className="font-display text-lg font-semibold text-[#24243A]">
                Add Dynamic Category
              </h2>
              <input
                required
                value={newCat.name}
                onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                placeholder="Category Name (e.g. Smart Home)"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs"
              />
              <input
                value={newCat.description}
                onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                placeholder="Category Description"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs"
              />
              <input
                value={newCat.subcategories}
                onChange={(e) => setNewCat({ ...newCat, subcategories: e.target.value })}
                placeholder="Subcategories (comma-separated)"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#6254E8] text-white text-xs font-semibold hover:bg-[#5144D4] cursor-pointer"
              >
                Add Category
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {categories.map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E7E7F0] bg-white p-4 space-y-1">
                  <div className="font-semibold text-sm text-[#24243A]">{c.name}</div>
                  <div className="text-xs text-[#73758A]">{c.description}</div>
                  <div className="text-[11px] text-[#6254E8] pt-1">
                    {c.subcategories.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: COUPONS */}
        {tab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateCoupon}
              className="lg:col-span-5 rounded-2xl border border-[#E7E7F0] bg-white p-6 space-y-3 h-fit"
            >
              <h2 className="font-display text-lg font-semibold text-[#24243A]">
                Create Verified Coupon
              </h2>
              <input
                required
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                placeholder="Coupon Code (e.g. SAVE25)"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num uppercase"
              />
              <select
                value={newCoupon.marketplaceId}
                onChange={(e) => setNewCoupon({ ...newCoupon, marketplaceId: e.target.value })}
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs bg-white"
              >
                {marketplaces.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <input
                required
                value={newCoupon.title}
                onChange={(e) => setNewCoupon({ ...newCoupon, title: e.target.value })}
                placeholder="Offer Title"
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newCoupon.discountType}
                  onChange={(e) =>
                    setNewCoupon({
                      ...newCoupon,
                      discountType: e.target.value as 'percentage' | 'flat',
                    })
                  }
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs bg-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat (INR)</option>
                </select>
                <input
                  required
                  type="number"
                  min={1}
                  value={newCoupon.discountValue}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
                  placeholder="Value"
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num"
                />
                <input
                  type="number"
                  value={newCoupon.minimumOrder}
                  onChange={(e) => setNewCoupon({ ...newCoupon, minimumOrder: e.target.value })}
                  placeholder="Min Order"
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num"
                />
                <input
                  type="number"
                  value={newCoupon.maximumDiscount}
                  onChange={(e) => setNewCoupon({ ...newCoupon, maximumDiscount: e.target.value })}
                  placeholder="Max Discount"
                  className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num"
                />
              </div>
              <input
                type="date"
                value={newCoupon.expiryDate}
                onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#6254E8] text-white text-xs font-semibold hover:bg-[#5144D4] cursor-pointer"
              >
                Publish Verified Coupon
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#E7E7F0] bg-white p-4 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-mono-num font-semibold text-[#6254E8]">{c.code}</div>
                    <div className="font-semibold text-[#24243A] mt-0.5">{c.title}</div>
                    <div className="text-[#73758A]">
                      {c.marketplaceName} · Min ₹{c.minimumOrder}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                    {c.verificationStatus}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-3.5">
            {orders.length === 0 ? (
              <div className="rounded-xl border border-[#E7E7F0] bg-white p-8 text-xs text-[#73758A]">
                No customer orders recorded yet.
              </div>
            ) : (
              orders.map((o) => {
                const edit = orderEdits[o.id];
                return (
                  <div
                    key={o.id}
                    className="rounded-xl border border-[#E7E7F0] bg-white p-5 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="font-mono-num font-semibold text-[#6254E8]">
                          {o.id} · Ref: {o.orderReference} · Method: {o.paymentMethod.toUpperCase()}
                        </div>
                        <div className="font-semibold text-[#24243A] mt-0.5">
                          {o.deliveryAddress.fullName} ({o.deliveryAddress.city}{' '}
                          {o.deliveryAddress.postalCode}) · {o.marketplaceName}
                        </div>
                        <div className="text-[#73758A]">
                          {o.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-num text-sm font-semibold text-[#24243A]">
                          {formatMoney(o.totalAmount, o.currency)}
                        </div>
                        <div className="capitalize text-[#73758A]">
                          {o.orderStatus.replace(/_/g, ' ')} · {o.paymentStatus.replace(/_/g, ' ')}
                        </div>
                      </div>
                    </div>

                    {edit && (
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-3 border-t border-[#E7E7F0]">
                        <select
                          aria-label={`Order status for ${o.id}`}
                          value={edit.orderStatus}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [o.id]: { ...edit, orderStatus: e.target.value as OrderStatus },
                            }))
                          }
                          className="rounded-lg border border-[#E7E7F0] px-2.5 py-1.5 bg-white"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label={`Payment status for ${o.id}`}
                          value={edit.paymentStatus}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [o.id]: {
                                ...edit,
                                paymentStatus: e.target.value as OrderRecord['paymentStatus'],
                              },
                            }))
                          }
                          className="rounded-lg border border-[#E7E7F0] px-2.5 py-1.5 bg-white"
                        >
                          {PAYMENT_STATUSES.map((ps) => (
                            <option key={ps} value={ps}>
                              {ps.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>

                        <input
                          type="text"
                          value={edit.courier}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [o.id]: { ...edit, courier: e.target.value },
                            }))
                          }
                          placeholder="Courier"
                          className="rounded-lg border border-[#E7E7F0] px-2.5 py-1.5"
                        />

                        <input
                          type="text"
                          value={edit.trackingNumber}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [o.id]: { ...edit, trackingNumber: e.target.value },
                            }))
                          }
                          placeholder="Tracking / AWB #"
                          className="rounded-lg border border-[#E7E7F0] px-2.5 py-1.5 font-mono-num"
                        />

                        <button
                          type="button"
                          onClick={() => void handleUpdateOrder(o.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#6254E8] text-white font-semibold hover:bg-[#5144D4] cursor-pointer"
                        >
                          Save Order
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: SANITIZED PAYMENTS */}
        {tab === 'payments' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#EEF4FF] border border-[#D4E2FF] px-4 py-3 text-xs text-[#24243A] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#6254E8] shrink-0" />
              Sanitized payment ledger only — card numbers, CVV, UPI PINs, and banking credentials are never collected or stored.
            </div>
            <div className="rounded-2xl border border-[#E7E7F0] bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8F9FC] border-b border-[#E7E7F0] text-[#73758A] uppercase">
                    <th className="py-3 px-4">Reference</th>
                    <th className="py-3 px-4">Order</th>
                    <th className="py-3 px-4">Provider / Method</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E7F0]">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 px-4 text-[#73758A] text-center">
                        No payment records yet.
                      </td>
                    </tr>
                  ) : (
                    payments.map((pay) => (
                      <tr key={pay.id}>
                        <td className="py-3 px-4 font-mono-num font-semibold text-[#6254E8]">
                          {pay.paymentReference}
                        </td>
                        <td className="py-3 px-4 font-mono-num">{pay.orderId}</td>
                        <td className="py-3 px-4 uppercase">
                          {pay.provider} / {pay.method}
                          {pay.upiApp ? ` (${pay.upiApp})` : ''}
                          {pay.cardNetwork ? ` (${pay.cardNetwork})` : ''}
                        </td>
                        <td className="py-3 px-4 font-mono-num font-semibold text-[#24243A]">
                          {formatMoney(pay.amount, pay.currency)}
                        </td>
                        <td className="py-3 px-4 capitalize">
                          {pay.status.replace(/_/g, ' ')}
                        </td>
                        <td className="py-3 px-4 font-mono-num text-[#73758A]">
                          {new Date(pay.createdAt).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: USERS */}
        {tab === 'users' && (
          <div className="rounded-2xl border border-[#E7E7F0] bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8F9FC] border-b border-[#E7E7F0] text-[#73758A] uppercase">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Country / Currency</th>
                  <th className="py-3 px-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E7F0]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-semibold text-[#24243A]">{u.name}</td>
                    <td className="py-3 px-4 font-mono-num">@{u.username}</td>
                    <td className="py-3 px-4">{u.email}</td>
                    <td className="py-3 px-4 font-mono-num text-[#73758A]">{u.phone || '—'}</td>
                    <td className="py-3 px-4 font-mono-num">
                      {u.country} / {u.preferredCurrency}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-[#73758A]">
                      {new Date(u.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: SUPPORT TICKETS */}
        {tab === 'tickets' && (
          <div className="space-y-4">
            {tickets.length === 0 ? (
              <div className="rounded-xl border border-[#E7E7F0] bg-white p-8 text-xs text-[#73758A]">
                No support tickets submitted yet.
              </div>
            ) : (
              tickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-[#E7E7F0] bg-white p-5 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num font-semibold text-[#6254E8]">
                      {t.ticketNumber} · {t.category}
                    </span>
                    <span className="capitalize px-2 py-0.5 rounded bg-[#F2EFFF] text-[#24243A] font-semibold">
                      {t.status}
                    </span>
                  </div>
                  <div className="font-semibold text-sm text-[#24243A]">{t.subject}</div>
                  <p className="text-[#73758A]">{t.message}</p>
                  <div className="text-[#73758A]">
                    From: {t.customerName} ({t.email})
                  </div>
                  {t.status !== 'resolved' && (
                    <div className="flex gap-2 pt-2">
                      <input
                        type="text"
                        value={ticketReplies[t.id] ?? ''}
                        onChange={(e) =>
                          setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }))
                        }
                        placeholder="Write support reply..."
                        className="flex-1 rounded-lg border border-[#E7E7F0] px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => void handleResolveTicket(t.id)}
                        className="px-4 py-1.5 rounded-lg bg-[#6254E8] text-white font-medium hover:bg-[#5144D4] cursor-pointer"
                      >
                        Reply &amp; Resolve
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: NOTIFICATIONS BROADCAST */}
        {tab === 'notifications' && (
          <form
            onSubmit={handleSendNotification}
            className="max-w-xl rounded-2xl border border-[#E7E7F0] bg-white p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#6254E8]" />
              <h2 className="font-display text-lg font-semibold text-[#24243A]">
                Send Customer Notification
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={notifForm.userId}
                onChange={(e) => setNotifForm({ ...notifForm, userId: e.target.value })}
                className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs bg-white"
              >
                <option value="">All Registered Customers ({users.length})</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
              <select
                value={notifForm.type}
                onChange={(e) =>
                  setNotifForm({ ...notifForm, type: e.target.value as NotificationItem['type'] })
                }
                className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs bg-white"
              >
                <option value="order">Order Update</option>
                <option value="coupon">Coupon / Deal Alert</option>
                <option value="price_drop">Price Drop</option>
                <option value="support">Support Message</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={notifForm.title}
              onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
              placeholder="Notification Title"
              className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              required
              value={notifForm.message}
              onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
              placeholder="Notification message..."
              className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#6254E8] text-white text-xs font-semibold hover:bg-[#5144D4] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Send Notification
            </button>
          </form>
        )}

        {/* TAB: AUDIT LOGS */}
        {tab === 'logs' && (
          <div className="rounded-2xl border border-[#E7E7F0] bg-white divide-y divide-[#E7E7F0]">
            {logs.map((log) => (
              <div key={log.id} className="p-4 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono-num font-semibold text-[#6254E8]">{log.action}</span>{' '}
                  <span className="text-[#24243A]">
                    ({log.entityType}: {log.entityId})
                  </span>{' '}
                  <span className="text-[#73758A]">by {log.adminEmail}</span>
                </div>
                <span className="font-mono-num text-[#73758A]">
                  {new Date(log.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
