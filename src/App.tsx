import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BrandsPage } from './pages/BrandsPage';
import { BrandDetailPage } from './pages/BrandDetailPage';
import { ComparePage } from './pages/ComparePage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { CouponsPage } from './pages/CouponsPage';
import { WishlistPage } from './pages/WishlistPage';
import { TrackingPage } from './pages/TrackingPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { HelpCenterPage } from './pages/HelpCenterPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

function ToastBanner() {
  const { toast, clearToast } = useApp();
  if (!toast) return null;

  const toneClass =
    toast.tone === 'success'
      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
      : toast.tone === 'error'
        ? 'bg-rose-50 border-rose-300 text-rose-900'
        : 'bg-[#F2EFFF] border-[#CFC8F8] text-[#24243A]';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-xs font-medium shadow-md flex items-center justify-between gap-3 animate-fade-slide-up ${toneClass}`}
    >
      <span>{toast.text}</span>
      <button
        type="button"
        onClick={clearToast}
        className="text-current opacity-70 hover:opacity-100 cursor-pointer"
      >
        Dismiss
      </button>
    </div>
  );
}

function RouteThemeGuard() {
  const location = useLocation();
  const { setActiveThemeCategory } = useApp();

  useEffect(() => {
    const p = location.pathname;
    if (p === '/compare') {
      setActiveThemeCategory('compare');
    } else if (!p.startsWith('/products') && !p.startsWith('/brands')) {
      setActiveThemeCategory(null);
    }
  }, [location.pathname, setActiveThemeCategory]);

  return null;
}

function AppShell() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--theme-bg)] text-[#24243A] theme-surface-transition">
      <RouteThemeGuard />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/brands/:slug" element={<BrandDetailPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id/confirmation" element={<OrderConfirmationPage />} />
          <Route path="/coupons" element={<CouponsPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/ai-assistant" element={<AiAssistantPage />} />
          <Route path="/help" element={<HelpCenterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}
