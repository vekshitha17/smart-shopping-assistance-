import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AddressRecord,
  CartItem,
  CategoryDef,
  CurrencyCode,
  CurrencyRates,
  Marketplace,
  NotificationItem,
  PriceTrackerItem,
  UserPublic,
} from '../types/ssa';
import {
  COUNTRIES,
  convertAmount,
  formatMoney,
  REFERENCE_RATES_FROM_INR,
} from '../utils/ssaLogic';
import { extractApiError, setApiToken, ssaApi } from '../services/api';
import {
  NEUTRAL_THEME,
  resolveCategoryTheme,
  type CategoryThemePalette,
} from '../utils/categoryThemes';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  user: UserPublic | null;
  token: string | null;
  authReady: boolean;
  country: string;
  currency: CurrencyCode;
  rates: CurrencyRates;
  categories: CategoryDef[];
  marketplaces: Marketplace[];
  cart: CartItem[];
  addresses: AddressRecord[];
  wishlistIds: string[];
  trackers: PriceTrackerItem[];
  notifications: NotificationItem[];
  unreadCount: number;
  compareIds: string[];
  toast: ToastMessage | null;
  activeCategoryTheme: CategoryThemePalette;
  cartBounceTick: number;
  setActiveThemeCategory: (category?: string | null) => void;
  setCountryAndCurrency: (countryCode: string, currencyCode?: CurrencyCode) => void;
  setCurrency: (currencyCode: CurrencyCode) => void;
  formatFromInr: (amountInr: number) => string;
  convertFromInr: (amountInr: number) => number;
  applyAuthSession: (token: string, user: UserPublic) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserCollections: () => Promise<void>;
  refreshAddresses: () => Promise<void>;
  refreshCatalogMeta: () => Promise<void>;
  addToCart: (productId: string, listingId?: string, selectedVariant?: string) => Promise<boolean>;
  updateCartItemState: (
    itemId: string,
    payload: { quantity?: number; selected?: boolean; selectedVariant?: string; listingId?: string },
  ) => Promise<void>;
  removeCartItemState: (itemId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  toggleCompare: (productId: string) => void;
  setCompareIds: (ids: string[]) => void;
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  clearToast: () => void;
}

const DEFAULT_RATES: CurrencyRates = {
  base: 'INR',
  rates: REFERENCE_RATES_FROM_INR,
  source: 'cached-reference',
  lastUpdated: new Date().toISOString(),
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  // Auth token stays in React memory + HttpOnly session cookie (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserPublic | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [country, setCountry] = useState<string>('IN');
  const [currency, setCurrencyState] = useState<CurrencyCode>('INR');
  const [rates, setRates] = useState<CurrencyRates>(DEFAULT_RATES);
  const [categories, setCategories] = useState<CategoryDef[]>([]);
  const [marketplaces, setMarketplaces] = useState<Marketplace[]>([]);
  const [serverCart, setServerCart] = useState<CartItem[]>([]);
  const [guestCart, setGuestCart] = useState<CartItem[]>(() => {
    try {
      const raw = window.sessionStorage.getItem('ssa_temp_guest_cart');
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const guestCartRef = useRef<CartItem[]>([]);
  guestCartRef.current = guestCart;

  useEffect(() => {
    try {
      if (guestCart.length > 0) {
        window.sessionStorage.setItem('ssa_temp_guest_cart', JSON.stringify(guestCart));
      } else {
        window.sessionStorage.removeItem('ssa_temp_guest_cart');
      }
    } catch {
      // ignore storage restrictions
    }
  }, [guestCart]);

  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [trackers, setTrackers] = useState<PriceTrackerItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([
    'prod-samsung-s25-ultra',
    'prod-apple-iphone-16-pro',
  ]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [activeCategoryTheme, setActiveCategoryTheme] = useState<CategoryThemePalette>(NEUTRAL_THEME);
  const [cartBounceTick, setCartBounceTick] = useState(0);

  const setActiveThemeCategory = useCallback((category?: string | null) => {
    const next = resolveCategoryTheme(category);
    setActiveCategoryTheme((prev) => (prev.key === next.key ? prev : next));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-bg', activeCategoryTheme.bg);
    root.style.setProperty('--theme-secondary', activeCategoryTheme.secondary);
    root.style.setProperty('--theme-accent', activeCategoryTheme.accent);
    root.style.setProperty('--theme-accent-deep', activeCategoryTheme.accentDeep);
    root.style.setProperty('--theme-highlight', activeCategoryTheme.highlight);
    root.style.setProperty('--theme-border', activeCategoryTheme.border);
    root.style.setProperty('--theme-hero-gradient', activeCategoryTheme.heroGradient);
    root.dataset.categoryTheme = activeCategoryTheme.key;
  }, [activeCategoryTheme]);

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshCatalogMeta = useCallback(async () => {
    try {
      const [meta, rateData] = await Promise.all([
        ssaApi.getCategories(),
        ssaApi.getCurrencyRates(),
      ]);
      setCategories(meta.categories);
      setMarketplaces(meta.marketplaces);
      setRates(rateData);
    } catch {
      // Keep fallback rates if offline
    }
  }, []);

  useEffect(() => {
    void refreshCatalogMeta();
  }, [refreshCatalogMeta]);

  const loadAuthedCollections = useCallback(async () => {
    try {
      const [cartRes, wishRes, trackRes, notifRes, addrRes] = await Promise.all([
        ssaApi.getCart(),
        ssaApi.getWishlist(),
        ssaApi.getPriceTrackers(),
        ssaApi.getNotifications(),
        ssaApi.getAddresses(),
      ]);
      setServerCart(cartRes.items);
      setWishlistIds(wishRes.productIds);
      setTrackers(trackRes.trackers);
      setNotifications(notifRes.notifications);
      setAddresses(addrRes.addresses);
    } catch {
      // Admin-only console account may not have customer collections
    }
  }, []);

  // Rehydrate authenticated session from HttpOnly cookie on initial load / page reload (zero 401 noise for guests)
  useEffect(() => {
    let active = true;
    ssaApi
      .session()
      .then(async (res) => {
        if (!active || !res.authenticated || !res.user) return;
        const activeToken = res.token ?? 'cookie_session';
        if (res.token) setApiToken(res.token);
        setToken(activeToken);
        setUser(res.user);
        if (res.user.country) setCountry(res.user.country);
        if (res.user.preferredCurrency) setCurrencyState(res.user.preferredCurrency);
        await loadAuthedCollections();
      })
      .catch(() => {
        // Guest visitor
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, [loadAuthedCollections]);

  const refreshAddresses = useCallback(async () => {
    if (!user) {
      setAddresses([]);
      return;
    }
    try {
      const res = await ssaApi.getAddresses();
      setAddresses(res.addresses);
    } catch {
      // ignore
    }
  }, [user]);

  const refreshUserCollections = useCallback(async () => {
    if (!user) {
      setServerCart([]);
      setWishlistIds([]);
      setTrackers([]);
      setNotifications([]);
      setAddresses([]);
      return;
    }
    await loadAuthedCollections();
  }, [user, loadAuthedCollections]);

  const applyAuthSession = useCallback(
    async (nextToken: string, nextUser: UserPublic) => {
      setApiToken(nextToken);
      setToken(nextToken);
      setUser(nextUser);
      if (nextUser.country) setCountry(nextUser.country);
      if (nextUser.preferredCurrency) setCurrencyState(nextUser.preferredCurrency);

      // Seamlessly merge any guest cart items into the user's persisted backend cart so nothing is lost on login!
      const pendingGuest = guestCartRef.current;
      if (pendingGuest.length > 0 && nextUser.role !== 'admin') {
        try {
          const merged = await ssaApi.mergeCart(
            pendingGuest.map((item) => ({
              productId: item.productId,
              listingId: item.listingId,
              quantity: item.quantity,
              selectedVariant: item.selectedVariant,
            })),
          );
          setServerCart(merged.items);
          setGuestCart([]);
        } catch {
          // fallback to loading server cart below
        }
      }

      await loadAuthedCollections();
    },
    [loadAuthedCollections],
  );

  const logout = useCallback(async () => {
    try {
      if (token || user) {
        await ssaApi.logout();
      }
    } catch {
      // Ignore if token already expired
    } finally {
      setApiToken(null);
      setToken(null);
      setUser(null);
      setServerCart([]);
      setGuestCart([]);
      setAddresses([]);
      setWishlistIds([]);
      setTrackers([]);
      setNotifications([]);
      showToast('You have been signed out securely.', 'info');
    }
  }, [token, user, showToast]);

  const setCountryAndCurrency = useCallback((countryCode: string, currencyCode?: CurrencyCode) => {
    setCountry(countryCode);
    if (currencyCode) {
      setCurrencyState(currencyCode);
    } else {
      const match = COUNTRIES.find((c) => c.code === countryCode);
      if (match) setCurrencyState(match.defaultCurrency);
    }
  }, []);

  const setCurrency = useCallback((currencyCode: CurrencyCode) => {
    setCurrencyState(currencyCode);
  }, []);

  const convertFromInr = useCallback(
    (amountInr: number) => convertAmount(amountInr, 'INR', currency, rates.rates),
    [currency, rates.rates],
  );

  const formatFromInr = useCallback(
    (amountInr: number) => formatMoney(convertFromInr(amountInr), currency),
    [convertFromInr, currency],
  );

  const addToCart = useCallback(
    async (productId: string, listingId?: string, selectedVariant?: string) => {
      if (!user) {
        // Guest shopping: allow adding to temporary session cart and merge automatically on login/checkout!
        try {
          const detail = await ssaApi.getProductDetail(productId, currency, country);
          const chosenListing = listingId
            ? detail.analysis.listings.find((l) => l.id === listingId) ?? detail.analysis.listings[0]
            : detail.analysis.listings[0];
          if (!chosenListing) {
            showToast('No available listing found for this product.', 'error');
            return false;
          }
          const mp = marketplaces.find((m) => m.id === chosenListing.marketplaceId);
          setGuestCart((prev) => {
            const existing = prev.find(
              (c) => c.productId === productId && c.listingId === chosenListing.id,
            );
            if (existing) {
              return prev.map((c) =>
                c.id === existing.id
                  ? {
                      ...c,
                      quantity: Math.min(20, c.quantity + 1),
                      selected: true,
                      selectedVariant: selectedVariant || c.selectedVariant,
                    }
                  : c,
              );
            }
            return [
              ...prev,
              {
                id: `guest_${productId}_${chosenListing.id}`,
                productId,
                listingId: chosenListing.id,
                quantity: 1,
                selectedVariant: selectedVariant || chosenListing.variantLabel,
                selected: true,
                addedAt: new Date().toISOString(),
                product: detail.product,
                listing: chosenListing,
                marketplace: mp,
              },
            ];
          });
          setCartBounceTick((t) => t + 1);
          showToast('Added to Cart. Sign in at checkout to save and complete your order.', 'success');
          return true;
        } catch (err) {
          showToast(extractApiError(err), 'error');
          return false;
        }
      }

      try {
        const res = await ssaApi.addToCart({
          productId,
          listingId,
          selectedVariant,
          quantity: 1,
        });
        setServerCart(res.items);
        setCartBounceTick((t) => t + 1);
        showToast('Added to Smart Shopping Cart.', 'success');
        return true;
      } catch (err) {
        showToast(extractApiError(err), 'error');
        return false;
      }
    },
    [user, currency, country, marketplaces, showToast],
  );

  const updateCartItemState = useCallback(
    async (
      itemId: string,
      payload: { quantity?: number; selected?: boolean; selectedVariant?: string; listingId?: string },
    ) => {
      if (!user) {
        setGuestCart((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  quantity: payload.quantity ?? item.quantity,
                  selected: payload.selected !== undefined ? payload.selected : item.selected,
                  selectedVariant: payload.selectedVariant ?? item.selectedVariant,
                }
              : item,
          ),
        );
        return;
      }
      try {
        const res = await ssaApi.updateCartItem(itemId, payload);
        setServerCart(res.items);
      } catch (err) {
        showToast(extractApiError(err), 'error');
      }
    },
    [user, showToast],
  );

  const removeCartItemState = useCallback(
    async (itemId: string) => {
      if (!user) {
        setGuestCart((prev) => prev.filter((item) => item.id !== itemId));
        showToast('Item removed from cart.', 'info');
        return;
      }
      try {
        const res = await ssaApi.removeCartItem(itemId);
        setServerCart(res.items);
        showToast('Item removed from cart.', 'info');
      } catch (err) {
        showToast(extractApiError(err), 'error');
      }
    },
    [user, showToast],
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        showToast('Sign in to save items to your Wishlist.', 'error');
        return false;
      }
      try {
        if (wishlistIds.includes(productId)) {
          const res = await ssaApi.removeWishlist(productId);
          setWishlistIds(res.productIds);
          showToast('Removed from Wishlist.', 'info');
        } else {
          const res = await ssaApi.addWishlist(productId);
          setWishlistIds(res.productIds);
          showToast('Saved to Wishlist.', 'success');
        }
        return true;
      } catch (err) {
        showToast(extractApiError(err), 'error');
        return false;
      }
    },
    [user, wishlistIds, showToast],
  );

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          showToast('Removed from comparison list.', 'info');
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 4) {
          showToast('You can compare up to 4 products at once.', 'error');
          return prev;
        }
        showToast('Added to Compare matrix.', 'success');
        return [...prev, productId];
      });
    },
    [showToast],
  );

  const cart = user ? serverCart : guestCart;

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      token,
      authReady,
      country,
      currency,
      rates,
      categories,
      marketplaces,
      cart,
      addresses,
      wishlistIds,
      trackers,
      notifications,
      unreadCount,
      compareIds,
      toast,
      activeCategoryTheme,
      cartBounceTick,
      setActiveThemeCategory,
      setCountryAndCurrency,
      setCurrency,
      formatFromInr,
      convertFromInr,
      applyAuthSession,
      logout,
      refreshUserCollections,
      refreshAddresses,
      refreshCatalogMeta,
      addToCart,
      updateCartItemState,
      removeCartItemState,
      toggleWishlist,
      toggleCompare,
      setCompareIds,
      showToast,
      clearToast,
    }),
    [
      user,
      token,
      authReady,
      country,
      currency,
      rates,
      categories,
      marketplaces,
      cart,
      addresses,
      wishlistIds,
      trackers,
      notifications,
      unreadCount,
      compareIds,
      toast,
      activeCategoryTheme,
      cartBounceTick,
      setActiveThemeCategory,
      setCountryAndCurrency,
      setCurrency,
      formatFromInr,
      convertFromInr,
      applyAuthSession,
      logout,
      refreshUserCollections,
      refreshAddresses,
      refreshCatalogMeta,
      addToCart,
      updateCartItemState,
      removeCartItemState,
      toggleWishlist,
      toggleCompare,
      showToast,
      clearToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
