import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Edit3,
  Home,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tag,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import { COUNTRIES, formatMoney } from '../utils/ssaLogic';
import { ProductImage } from '../components/ProductImage';
import type {
  AddressRecord,
  AddressType,
  CardNetworkType,
  PaymentGatewayStatus,
  PaymentMethodType,
  UpiAppType,
} from '../types/ssa';

type CheckoutStep = 1 | 2 | 3 | 4;

const STEPS: Array<{ step: CheckoutStep; label: string }> = [
  { step: 1, label: 'Review Cart' },
  { step: 2, label: 'Delivery Address' },
  { step: 3, label: 'Payment Method' },
  { step: 4, label: 'Order Review' },
];

const UPI_APPS: Array<{ id: UpiAppType; label: string; hint: string }> = [
  { id: 'gpay', label: 'Google Pay', hint: 'UPI ID or GPay intent' },
  { id: 'phonepe', label: 'PhonePe', hint: 'Instant UPI approval' },
  { id: 'paytm', label: 'Paytm UPI', hint: 'Paytm UPI & QR' },
  { id: 'other_upi', label: 'Other UPI App', hint: 'BHIM, CRED, Amazon Pay UPI' },
];

const CARD_NETWORKS: Array<{ id: CardNetworkType; label: string }> = [
  { id: 'visa', label: 'Visa' },
  { id: 'mastercard', label: 'Mastercard' },
  { id: 'rupay', label: 'RuPay' },
];

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `chk_${crypto.randomUUID()}`;
  }
  return `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckoutPage() {
  const {
    user,
    authReady,
    cart,
    addresses,
    refreshAddresses,
    refreshUserCollections,
    showToast,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as { couponCode?: string } | null) || null;

  const [step, setStep] = useState<CheckoutStep>(1);

  // Coupon state
  const [couponInput, setCouponInput] = useState(locationState?.couponCode || '');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    reason: string;
  } | null>(null);

  // Address state
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addrFullName, setAddrFullName] = useState(user?.name || '');
  const [addrPhone, setAddrPhone] = useState(user?.phone || '');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostalCode, setAddrPostalCode] = useState('');
  const [addrCountry, setAddrCountry] = useState(user?.country || 'IN');
  const [addrType, setAddrType] = useState<AddressType>('Home');
  const [addrDefault, setAddrDefault] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  // Payment state
  const [paymentConfig, setPaymentConfig] = useState<PaymentGatewayStatus | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType | null>(null);
  const [upiApp, setUpiApp] = useState<UpiAppType>('gpay');
  const [cardNetwork, setCardNetwork] = useState<CardNetworkType>('visa');
  const [codCheck, setCodCheck] = useState<{
    checked: boolean;
    eligible: boolean;
    codFee: number;
    reason: string;
  }>({ checked: false, eligible: false, codFee: 0, reason: 'Select a delivery address first.' });

  const [submitting, setSubmitting] = useState(false);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  const selectedItems = useMemo(
    () => cart.filter((item) => item.selected !== false),
    [cart],
  );

  const selectedItemIds = useMemo(() => selectedItems.map((i) => i.id), [selectedItems]);

  const activeCurrency = selectedItems[0]?.listing?.currency || 'INR';
  const primaryMarketplaceId = selectedItems[0]?.listing?.marketplaceId || undefined;

  const subtotal = useMemo(
    () => selectedItems.reduce((sum, i) => sum + (i.listing?.price || 0) * i.quantity, 0),
    [selectedItems],
  );
  const shippingCost = useMemo(
    () => selectedItems.reduce((sum, i) => sum + (i.listing?.shippingCost || 0), 0),
    [selectedItems],
  );
  const taxAmount = useMemo(
    () => selectedItems.reduce((sum, i) => sum + (i.listing?.taxAmount || 0) * i.quantity, 0),
    [selectedItems],
  );
  const couponDiscount = appliedCoupon?.discountAmount || 0;
  const activeCodFee = paymentMethod === 'cod' && codCheck.eligible ? codCheck.codFee : 0;
  const finalPayable = Math.max(0, subtotal + shippingCost + activeCodFee + taxAmount - couponDiscount);

  // Keep default selected address synced
  useEffect(() => {
    if (addresses.length > 0) {
      const stillExists = addresses.some((a) => a.id === selectedAddressId);
      if (!stillExists) {
        const def = addresses.find((a) => a.isDefault) || addresses[0];
        setSelectedAddressId(def.id);
      }
      setShowAddressForm(false);
    } else if (user) {
      setShowAddressForm(true);
      if (!addrFullName) setAddrFullName(user.name);
      if (!addrPhone && user.phone) setAddrPhone(user.phone);
    }
  }, [addresses, selectedAddressId, user, addrFullName, addrPhone]);

  // Fetch payment gateway configuration
  useEffect(() => {
    if (!user) return;
    let active = true;
    ssaApi
      .getPaymentConfig()
      .then((cfg) => {
        if (active) setPaymentConfig(cfg);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  // Auto-apply passed coupon code from CartPage
  useEffect(() => {
    if (!user || !locationState?.couponCode || subtotal <= 0) return;
    let active = true;
    ssaApi
      .validateCoupon({
        code: locationState.couponCode,
        subtotal,
        marketplaceId: primaryMarketplaceId,
      })
      .then((res) => {
        if (active && res.valid) {
          setAppliedCoupon({
            code: locationState.couponCode!.toUpperCase(),
            discountAmount: res.discountAmount,
            reason: res.reason,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, locationState?.couponCode, subtotal, primaryMarketplaceId]);

  const selectedAddress: AddressRecord | undefined = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId),
    [addresses, selectedAddressId],
  );

  // Re-evaluate COD eligibility whenever address or cart items change
  useEffect(() => {
    if (!user || !selectedAddress || selectedItemIds.length === 0) return;
    let active = true;
    ssaApi
      .checkCodEligibility({
        selectedItemIds,
        country: selectedAddress.country,
        postalCode: selectedAddress.postalCode,
      })
      .then((res) => {
        if (!active) return;
        setCodCheck({
          checked: true,
          eligible: res.eligible,
          codFee: res.codFee,
          reason: res.reason,
        });
        if (!res.eligible && paymentMethod === 'cod') {
          setPaymentMethod(null);
        }
      })
      .catch(() => {
        if (active) {
          setCodCheck({
            checked: true,
            eligible: false,
            codFee: 0,
            reason: 'Could not verify COD eligibility for this destination.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [user, selectedAddress, selectedItemIds, paymentMethod]);

  if (!authReady) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-14 px-4">
        <div className="max-w-4xl mx-auto h-64 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
      </div>
    );
  }

  // Mandatory login gate — preserves cart items and returns to /checkout right after sign-in/register
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{
          from: '/checkout',
          message:
            'Please sign in or create an account to continue checkout. Your cart items will be saved automatically.',
        }}
        replace
      />
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-16 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#E7E7F0] p-10 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-[#6254E8] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold text-[#24243A]">
            No items selected for checkout
          </h1>
          <p className="text-sm text-[#73758A]">
            Add products to your Smart Shopping Cart or select items to proceed with checkout.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/cart"
              className="px-5 py-2.5 rounded-lg bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
            >
              Return to Cart
            </Link>
            <Link
              to="/products"
              className="px-5 py-2.5 rounded-lg border border-[#E7E7F0] text-sm font-medium text-[#24243A] hover:bg-[#F2EFFF]"
            >
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  async function handleValidateCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      const res = await ssaApi.validateCoupon({
        code: couponInput.trim(),
        subtotal,
        marketplaceId: primaryMarketplaceId,
      });
      if (res.valid) {
        setAppliedCoupon({
          code: couponInput.trim().toUpperCase(),
          discountAmount: res.discountAmount,
          reason: res.reason,
        });
        showToast(res.reason, 'success');
      } else {
        setAppliedCoupon(null);
        showToast(res.reason, 'error');
      }
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  function startNewAddress() {
    setEditingAddressId(null);
    setAddrFullName(user?.name || '');
    setAddrPhone(user?.phone || '');
    setAddrStreet('');
    setAddrCity('');
    setAddrState('');
    setAddrPostalCode('');
    setAddrCountry(user?.country || 'IN');
    setAddrType('Home');
    setAddrDefault(addresses.length === 0);
    setShowAddressForm(true);
  }

  function startEditAddress(addr: AddressRecord) {
    setEditingAddressId(addr.id);
    setAddrFullName(addr.fullName);
    setAddrPhone(addr.phone);
    setAddrStreet(addr.street);
    setAddrCity(addr.city);
    setAddrState(addr.state);
    setAddrPostalCode(addr.postalCode);
    setAddrCountry(addr.country);
    setAddrType(addr.addressType);
    setAddrDefault(addr.isDefault);
    setShowAddressForm(true);
  }

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const payload = {
        fullName: addrFullName.trim(),
        phone: addrPhone.trim(),
        street: addrStreet.trim(),
        city: addrCity.trim(),
        state: addrState.trim(),
        postalCode: addrPostalCode.trim(),
        country: addrCountry,
        addressType: addrType,
        isDefault: addrDefault,
      };
      const res = editingAddressId
        ? await ssaApi.updateAddress(editingAddressId, payload)
        : await ssaApi.createAddress(payload);
      await refreshAddresses();
      setSelectedAddressId(res.address.id);
      setShowAddressForm(false);
      setEditingAddressId(null);
      showToast(
        editingAddressId ? 'Delivery address updated.' : 'Delivery address saved to your account.',
        'success',
      );
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSavingAddress(false);
    }
  }

  async function handleDeleteAddress(id: string) {
    try {
      await ssaApi.deleteAddress(id);
      await refreshAddresses();
      showToast('Address deleted.', 'info');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleConfirmOrder() {
    if (!selectedAddress) {
      showToast('Please select or add a delivery address.', 'error');
      setStep(2);
      return;
    }
    if (!paymentMethod) {
      showToast('Please select a payment method before confirming.', 'error');
      setStep(3);
      return;
    }
    if (paymentMethod === 'cod' && !codCheck.eligible) {
      showToast(codCheck.reason, 'error');
      setStep(3);
      return;
    }

    setSubmitting(true);
    try {
      const res = await ssaApi.placeCheckoutOrder({
        idempotencyKey: idempotencyKeyRef.current,
        selectedItemIds,
        addressId: selectedAddress.id,
        paymentMethod,
        upiApp: paymentMethod === 'upi' ? upiApp : undefined,
        cardNetwork: paymentMethod === 'card' ? cardNetwork : undefined,
        couponCode: appliedCoupon?.code,
      });

      // Handle live Razorpay Hosted Checkout if configured
      if (res.gatewayCheckout && res.gatewayCheckout.provider === 'razorpay') {
        const loaded = await loadRazorpayCheckoutScript();
        if (!loaded || !window.Razorpay) {
          showToast(
            'Unable to load Razorpay Checkout script. Your order is saved as pending gateway confirmation.',
            'error',
          );
          await refreshUserCollections();
          navigate(`/orders/${res.order.id}/confirmation`, {
            state: { disclaimer: res.disclaimer, externalCheckoutUrls: res.externalCheckoutUrls },
          });
          return;
        }

        const rzp = new window.Razorpay({
          key: res.gatewayCheckout.keyId,
          amount: res.gatewayCheckout.amountMinor,
          currency: res.gatewayCheckout.currency,
          name: 'Smart Shopping Assistant',
          description: `Order ${res.order.id}`,
          order_id: res.gatewayCheckout.gatewayOrderId,
          prefill: {
            name: selectedAddress.fullName,
            email: user?.email,
            contact: selectedAddress.phone,
          },
          theme: { color: '#6254E8' },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              await ssaApi.verifyRazorpayPayment({
                orderId: res.order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              await refreshUserCollections();
              showToast('Payment verified via Razorpay! Order confirmed.', 'success');
              navigate(`/orders/${res.order.id}/confirmation`, {
                state: {
                  disclaimer: 'Payment verified cryptographically via Razorpay.',
                  externalCheckoutUrls: res.externalCheckoutUrls,
                },
              });
            } catch (verifyErr) {
              showToast(extractApiError(verifyErr), 'error');
            }
          },
          modal: {
            ondismiss: () => {
              showToast(
                'Payment window closed. Order remains pending until payment is verified.',
                'info',
              );
              setSubmitting(false);
            },
          },
        });
        rzp.open();
        return;
      }

      // COD confirmed or honest external marketplace checkout handoff
      await refreshUserCollections();
      showToast(
        paymentMethod === 'cod'
          ? `COD Order ${res.order.id} confirmed!`
          : `Order ${res.order.id} created — complete payment on the official marketplace.`,
        'success',
      );
      navigate(`/orders/${res.order.id}/confirmation`, {
        state: {
          disclaimer: res.disclaimer,
          externalCheckoutUrls: res.externalCheckoutUrls,
        },
      });
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header & 5-Stage Progress Stepper */}
        <div className="bg-white rounded-2xl border border-[#E7E7F0] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
                Secure Customer Checkout
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A] mt-0.5">
                Complete Your Order
              </h1>
            </div>
            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#73758A] hover:text-[#6254E8]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Edit Smart Cart
            </Link>
          </div>

          <ol className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[...STEPS, { step: 5 as const, label: 'Confirmation' }].map((item) => {
              const completed = item.step < step;
              const current = item.step === step;
              const canJump = item.step < step;
              return (
                <li key={item.step}>
                  <button
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && setStep(item.step as CheckoutStep)}
                    className={`w-full rounded-xl border px-3 py-2.5 flex items-center gap-2.5 text-left transition-all ${
                      current
                        ? 'bg-[#F2EFFF] border-[#6254E8] text-[#24243A]'
                        : completed
                          ? 'bg-[#EEF4FF] border-[#C9D8FF] text-[#24243A] cursor-pointer hover:border-[#6254E8]'
                          : 'bg-[#F8F9FC] border-[#E7E7F0] text-[#73758A]'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                        completed
                          ? 'bg-[#6254E8] text-white'
                          : current
                            ? 'bg-[#6254E8] text-white'
                            : 'bg-white border border-[#E7E7F0] text-[#73758A]'
                      }`}
                    >
                      {completed ? <Check className="w-3.5 h-3.5" /> : item.step}
                    </span>
                    <span className="text-xs font-medium leading-tight">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Main Left Stage Content */}
          <div className="lg:col-span-8 space-y-5">
            {/* STAGE 1: REVIEW CART */}
            {step === 1 && (
              <section className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#E7E7F0] pb-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#24243A]">
                      Stage 1 — Review Cart Items ({selectedItems.length})
                    </h2>
                    <p className="text-xs text-[#73758A] mt-0.5">
                      Verify seller, marketplace, variant, quantity, and demonstration catalog pricing before choosing delivery.
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#E7E7F0]">
                  {selectedItems.map((item) => (
                    <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                      <div className="w-20 h-20 rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] overflow-hidden shrink-0">
                        <ProductImage
                          src={item.listing?.imageUrl || item.product?.images[0] || ''}
                          alt={item.product?.name || 'Product'}
                          title={item.product?.name || 'Product'}
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6254E8]">
                            {item.product?.brand} · {item.marketplace?.name || item.listing?.marketplaceName}
                          </span>
                          <span className="font-mono-num text-sm font-semibold text-[#24243A]">
                            {formatMoney(
                              (item.listing?.price || 0) * item.quantity,
                              item.listing?.currency || 'INR',
                            )}
                          </span>
                        </div>
                        <div className="font-semibold text-sm text-[#24243A]">
                          {item.product?.name}
                        </div>
                        <div className="text-xs text-[#73758A] flex flex-wrap gap-x-3 gap-y-0.5">
                          <span>Variant: {item.selectedVariant}</span>
                          <span>Qty: {item.quantity}</span>
                          <span>Seller: {item.listing?.seller}</span>
                          <span>
                            Shipping:{' '}
                            {item.listing?.shippingCost
                              ? formatMoney(item.listing.shippingCost, item.listing.currency)
                              : 'Free'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon inline */}
                <form
                  onSubmit={handleValidateCoupon}
                  className="rounded-xl bg-[#F2EFFF]/60 border border-[#E7E7F0] p-4 flex flex-col sm:flex-row gap-2.5 sm:items-center"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#24243A] shrink-0">
                    <Tag className="w-4 h-4 text-[#6254E8]" aria-hidden="true" />
                    Promo Code
                  </div>
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code (e.g. HDFCELEC10)"
                    className="flex-1 rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-xs font-mono-num uppercase text-[#24243A]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#6254E8] text-white text-xs font-medium hover:bg-[#5144D4] cursor-pointer"
                  >
                    Apply Coupon
                  </button>
                </form>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] cursor-pointer"
                  >
                    Continue to Delivery Address
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </section>
            )}

            {/* STAGE 2: DELIVERY ADDRESS */}
            {step === 2 && (
              <section className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E7F0] pb-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#24243A]">
                      Stage 2 — Select Delivery Address
                    </h2>
                    <p className="text-xs text-[#73758A] mt-0.5">
                      Choose a saved address or add a new shipping address to validate delivery &amp; COD availability.
                    </p>
                  </div>
                  {!showAddressForm && (
                    <button
                      type="button"
                      onClick={startNewAddress}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F2EFFF] text-[#6254E8] text-xs font-semibold hover:bg-[#E7E2FF] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add New Address
                    </button>
                  )}
                </div>

                {addresses.length > 0 && !showAddressForm && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {addresses.map((addr) => {
                      const active = addr.id === selectedAddressId;
                      return (
                        <div
                          key={addr.id}
                          onClick={() => setSelectedAddressId(addr.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => e.key === 'Enter' && setSelectedAddressId(addr.id)}
                          className={`rounded-xl border p-4 space-y-2 transition-all cursor-pointer ${
                            active
                              ? 'border-[#6254E8] bg-[#F2EFFF]/50 ring-1 ring-[#6254E8]/25'
                              : 'border-[#E7E7F0] bg-white hover:border-[#C5BDF2]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF4FF] text-[#24243A] text-[11px] font-semibold">
                                {addr.addressType === 'Work' ? (
                                  <Building2 className="w-3 h-3 text-[#6254E8]" />
                                ) : (
                                  <Home className="w-3 h-3 text-[#6254E8]" />
                                )}
                                {addr.addressType}
                              </span>
                              {addr.isDefault && (
                                <span className="text-[11px] font-medium text-[#6254E8]">
                                  Default
                                </span>
                              )}
                            </div>
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                active ? 'border-[#6254E8] bg-[#6254E8]' : 'border-[#C9CAD8]'
                              }`}
                            >
                              {active && <Check className="w-2.5 h-2.5 text-white" />}
                            </span>
                          </div>
                          <div className="font-semibold text-sm text-[#24243A]">{addr.fullName}</div>
                          <p className="text-xs text-[#73758A] leading-relaxed">
                            {addr.street}, {addr.city}, {addr.state} —{' '}
                            <span className="font-mono-num text-[#24243A]">{addr.postalCode}</span> (
                            {addr.country})
                          </p>
                          <div className="text-xs text-[#73758A] font-mono-num">
                            Phone: {addr.phone}
                          </div>
                          <div className="flex items-center gap-3 pt-2 border-t border-[#E7E7F0]">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                startEditAddress(addr);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#6254E8] hover:underline cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleDeleteAddress(addr.id);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {showAddressForm && (
                  <form
                    onSubmit={handleSaveAddress}
                    className="rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm text-[#24243A]">
                        {editingAddressId ? 'Edit Saved Address' : 'Add New Delivery Address'}
                      </h3>
                      {addresses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddressForm(false);
                            setEditingAddressId(null);
                          }}
                          className="text-xs text-[#73758A] hover:text-[#24243A] cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label htmlFor="chk-addr-name" className="text-xs font-medium text-[#24243A]">
                          Full Name
                        </label>
                        <input
                          id="chk-addr-name"
                          type="text"
                          required
                          value={addrFullName}
                          onChange={(e) => setAddrFullName(e.target.value)}
                          placeholder="Full recipient name"
                          className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="chk-addr-phone" className="text-xs font-medium text-[#24243A]">
                          Phone Number
                        </label>
                        <input
                          id="chk-addr-phone"
                          type="tel"
                          required
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="chk-addr-street" className="text-xs font-medium text-[#24243A]">
                        Street Address / House / Apartment
                      </label>
                      <input
                        id="chk-addr-street"
                        type="text"
                        required
                        value={addrStreet}
                        onChange={(e) => setAddrStreet(e.target.value)}
                        placeholder="Flat 402, Indiranagar 100 Feet Road"
                        className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="space-y-1">
                        <label htmlFor="chk-addr-city" className="text-xs font-medium text-[#24243A]">
                          City
                        </label>
                        <input
                          id="chk-addr-city"
                          type="text"
                          required
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          placeholder="Bengaluru"
                          className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="chk-addr-state" className="text-xs font-medium text-[#24243A]">
                          State
                        </label>
                        <input
                          id="chk-addr-state"
                          type="text"
                          required
                          value={addrState}
                          onChange={(e) => setAddrState(e.target.value)}
                          placeholder="Karnataka"
                          className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="chk-addr-pin" className="text-xs font-medium text-[#24243A]">
                          Postal / PIN Code
                        </label>
                        <input
                          id="chk-addr-pin"
                          type="text"
                          required
                          value={addrPostalCode}
                          onChange={(e) => setAddrPostalCode(e.target.value)}
                          placeholder="560038"
                          className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm font-mono-num text-[#24243A]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label htmlFor="chk-addr-country" className="text-xs font-medium text-[#24243A]">
                          Country
                        </label>
                        <select
                          id="chk-addr-country"
                          value={addrCountry}
                          onChange={(e) => setAddrCountry(e.target.value)}
                          className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-medium text-[#24243A] block">Address Type</span>
                        <div className="flex gap-2">
                          {(['Home', 'Work', 'Other'] as AddressType[]).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setAddrType(t)}
                              className={`flex-1 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                                addrType === t
                                  ? 'bg-[#6254E8] border-[#6254E8] text-white'
                                  : 'bg-white border-[#E7E7F0] text-[#24243A]'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-[#24243A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addrDefault}
                        onChange={(e) => setAddrDefault(e.target.checked)}
                        className="accent-[#6254E8]"
                      />
                      Set as default delivery address
                    </label>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingAddress}
                        className="px-5 py-2 rounded-lg bg-[#6254E8] text-white text-xs font-semibold hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
                      >
                        {savingAddress ? 'Saving Address...' : 'Save & Use This Address'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-[#E7E7F0]">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E7E7F0] text-xs font-medium text-[#24243A] hover:bg-[#F8F9FC] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Cart Review
                  </button>
                  <button
                    type="button"
                    disabled={!selectedAddress}
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
                  >
                    Continue to Payment Method
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            )}

            {/* STAGE 3: MANDATORY PAYMENT METHOD SELECTION */}
            {step === 3 && (
              <section className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-5">
                <div className="border-b border-[#E7E7F0] pb-4">
                  <h2 className="font-display text-2xl font-semibold text-[#24243A]">
                    How would you like to pay?
                  </h2>
                  <p className="text-xs text-[#73758A] mt-1">
                    Select one payment option below to proceed. All online payments use hosted gateways or official marketplace checkout — we never collect or store card numbers, CVV, or UPI PINs.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {/* OPTION A: UPI */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setPaymentMethod('upi')}
                    onKeyDown={(e) => e.key === 'Enter' && setPaymentMethod('upi')}
                    className={`rounded-2xl border p-5 transition-all cursor-pointer ${
                      paymentMethod === 'upi'
                        ? 'border-[#6254E8] bg-[#F2EFFF]/55 ring-1 ring-[#6254E8]/25'
                        : 'border-[#E7E7F0] bg-white hover:border-[#C5BDF2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="w-10 h-10 rounded-xl bg-[#EEF4FF] text-[#6254E8] flex items-center justify-center shrink-0">
                          <Smartphone className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="font-semibold text-sm text-[#24243A]">
                            UPI (Google Pay, PhonePe, Paytm, BHIM)
                          </div>
                          <p className="text-xs text-[#73758A] mt-0.5">
                            {paymentConfig?.razorpayConfigured
                              ? 'Verified via Razorpay Hosted UPI Checkout with cryptographic HMAC-SHA256 confirmation.'
                              : 'Razorpay API keys are not configured on this server; confirming creates a pending order with official marketplace checkout links (never falsely marked paid).'}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          paymentMethod === 'upi'
                            ? 'border-[#6254E8] bg-[#6254E8]'
                            : 'border-[#C9CAD8]'
                        }`}
                      >
                        {paymentMethod === 'upi' && <Check className="w-3 h-3 text-white" />}
                      </span>
                    </div>

                    {paymentMethod === 'upi' && (
                      <div
                        className="mt-4 pt-4 border-t border-[#E7E7F0] grid grid-cols-2 sm:grid-cols-4 gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {UPI_APPS.map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => setUpiApp(app.id)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                              upiApp === app.id
                                ? 'bg-[#6254E8] border-[#6254E8] text-white'
                                : 'bg-white border-[#E7E7F0] text-[#24243A] hover:border-[#6254E8]'
                            }`}
                          >
                            <div className="text-xs font-semibold">{app.label}</div>
                            <div
                              className={`text-[10px] mt-0.5 ${
                                upiApp === app.id ? 'text-white/80' : 'text-[#73758A]'
                              }`}
                            >
                              {app.hint}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* OPTION B: DEBIT / CREDIT CARD */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setPaymentMethod('card')}
                    onKeyDown={(e) => e.key === 'Enter' && setPaymentMethod('card')}
                    className={`rounded-2xl border p-5 transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#6254E8] bg-[#F2EFFF]/55 ring-1 ring-[#6254E8]/25'
                        : 'border-[#E7E7F0] bg-white hover:border-[#C5BDF2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="w-10 h-10 rounded-xl bg-[#EEF4FF] text-[#6254E8] flex items-center justify-center shrink-0">
                          <CreditCard className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="font-semibold text-sm text-[#24243A]">
                            Debit Card / Credit Card (Visa, Mastercard, RuPay)
                          </div>
                          <p className="text-xs text-[#73758A] mt-0.5">
                            {paymentConfig?.razorpayConfigured
                              ? 'Tokenized PCI-DSS hosted Razorpay card checkout with 3DS / OTP verification.'
                              : 'Redirected to official marketplace hosted card checkout. We never request raw card numbers, CVV, or banking passwords.'}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          paymentMethod === 'card'
                            ? 'border-[#6254E8] bg-[#6254E8]'
                            : 'border-[#C9CAD8]'
                        }`}
                      >
                        {paymentMethod === 'card' && <Check className="w-3 h-3 text-white" />}
                      </span>
                    </div>

                    {paymentMethod === 'card' && (
                      <div
                        className="mt-4 pt-4 border-t border-[#E7E7F0] space-y-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex flex-wrap gap-2">
                          {CARD_NETWORKS.map((net) => (
                            <button
                              key={net.id}
                              type="button"
                              onClick={() => setCardNetwork(net.id)}
                              className={`px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                                cardNetwork === net.id
                                  ? 'bg-[#6254E8] border-[#6254E8] text-white'
                                  : 'bg-white border-[#E7E7F0] text-[#24243A]'
                              }`}
                            >
                              {net.label}
                            </button>
                          ))}
                        </div>
                        <div className="rounded-lg bg-[#EEF4FF] px-3 py-2 text-[11px] text-[#24243A] flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 text-[#6254E8] shrink-0" />
                          Card credentials are entered exclusively on the PCI-DSS hosted gateway or official retailer page — never stored in our database.
                        </div>
                      </div>
                    )}
                  </div>

                  {/* OPTION C: CASH ON DELIVERY (COD) */}
                  <div
                    role="button"
                    tabIndex={codCheck.eligible ? 0 : -1}
                    aria-disabled={!codCheck.eligible}
                    onClick={() => codCheck.eligible && setPaymentMethod('cod')}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && codCheck.eligible && setPaymentMethod('cod')
                    }
                    className={`rounded-2xl border p-5 transition-all ${
                      !codCheck.eligible
                        ? 'border-[#E7E7F0] bg-[#F8F9FC] opacity-70 cursor-not-allowed'
                        : paymentMethod === 'cod'
                          ? 'border-[#6254E8] bg-[#F2EFFF]/55 ring-1 ring-[#6254E8]/25 cursor-pointer'
                          : 'border-[#E7E7F0] bg-white hover:border-[#C5BDF2] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="w-10 h-10 rounded-xl bg-[#EEF4FF] text-[#6254E8] flex items-center justify-center shrink-0">
                          <Banknote className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm text-[#24243A]">
                              Cash on Delivery (COD)
                            </span>
                            {codCheck.checked && codCheck.eligible && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                                {codCheck.codFee === 0 ? 'Free COD' : `₹${codCheck.codFee} COD fee`}
                              </span>
                            )}
                            {codCheck.checked && !codCheck.eligible && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold">
                                Unavailable
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#73758A] mt-0.5">
                            {codCheck.eligible
                              ? `Pay by cash or UPI at your doorstep on delivery. ${codCheck.reason}`
                              : codCheck.reason}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          paymentMethod === 'cod' && codCheck.eligible
                            ? 'border-[#6254E8] bg-[#6254E8]'
                            : 'border-[#C9CAD8]'
                        }`}
                      >
                        {paymentMethod === 'cod' && codCheck.eligible && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E7E7F0]">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E7E7F0] text-xs font-medium text-[#24243A] hover:bg-[#F8F9FC] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Delivery Address
                  </button>
                  <button
                    type="button"
                    disabled={!paymentMethod}
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
                  >
                    Review Final Order
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            )}

            {/* STAGE 4: FINAL ORDER REVIEW */}
            {step === 4 && selectedAddress && paymentMethod && (
              <section className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-5">
                <div className="border-b border-[#E7E7F0] pb-4">
                  <h2 className="font-display text-xl font-semibold text-[#24243A]">
                    Stage 4 — Final Order Review
                  </h2>
                  <p className="text-xs text-[#73758A] mt-0.5">
                    Review your delivery address, payment selection, and complete cost breakdown before confirming.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#24243A] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#6254E8]" /> Delivery Address
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-medium text-[#6254E8] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="text-sm font-semibold text-[#24243A]">
                      {selectedAddress.fullName} ({selectedAddress.addressType})
                    </div>
                    <p className="text-xs text-[#73758A]">
                      {selectedAddress.street}, {selectedAddress.city}, {selectedAddress.state}{' '}
                      {selectedAddress.postalCode}, {selectedAddress.country}
                    </p>
                    <p className="text-xs text-[#73758A] font-mono-num">
                      Phone: {selectedAddress.phone}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#24243A] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#6254E8]" /> Payment Method
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-xs font-medium text-[#6254E8] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="text-sm font-semibold text-[#24243A] capitalize">
                      {paymentMethod === 'upi'
                        ? `UPI — ${UPI_APPS.find((u) => u.id === upiApp)?.label || upiApp}`
                        : paymentMethod === 'card'
                          ? `Debit / Credit Card — ${cardNetwork.toUpperCase()}`
                          : 'Cash on Delivery (COD)'}
                    </div>
                    <p className="text-xs text-[#73758A]">
                      {paymentMethod === 'cod'
                        ? 'Order confirms immediately; pay on delivery.'
                        : paymentConfig?.razorpayConfigured
                          ? 'Opens Razorpay Hosted Checkout for cryptographic verification.'
                          : 'Creates a tracked order with direct official marketplace checkout links.'}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E7E7F0] divide-y divide-[#E7E7F0]">
                  {selectedItems.map((item) => (
                    <div key={item.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#24243A] truncate">
                          {item.product?.name}
                        </div>
                        <div className="text-[#73758A]">
                          {item.selectedVariant} × {item.quantity} ·{' '}
                          {item.marketplace?.name || item.listing?.marketplaceName}
                        </div>
                      </div>
                      <div className="font-mono-num font-semibold text-[#24243A] shrink-0">
                        {formatMoney(
                          (item.listing?.price || 0) * item.quantity,
                          item.listing?.currency || 'INR',
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E7E7F0]">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E7E7F0] text-xs font-medium text-[#24243A] hover:bg-[#F8F9FC] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Payment
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmOrder}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#6254E8] text-white text-sm font-semibold hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {submitting
                      ? 'Confirming Order...'
                      : paymentMethod === 'cod'
                        ? `Confirm COD Order · ${formatMoney(finalPayable, activeCurrency)}`
                        : `Confirm & Proceed · ${formatMoney(finalPayable, activeCurrency)}`}
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Persistent Order Cost Breakdown Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-4 sticky top-24">
              <h3 className="font-display text-lg font-semibold text-[#24243A]">
                Price Summary
              </h3>

              <dl className="space-y-2.5 text-sm border-y border-[#E7E7F0] py-4">
                <div className="flex justify-between">
                  <dt className="text-[#73758A]">Items ({selectedItems.reduce((s, i) => s + i.quantity, 0)})</dt>
                  <dd className="font-mono-num text-[#24243A]">
                    {formatMoney(subtotal, activeCurrency)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#73758A]">Delivery Fee</dt>
                  <dd className="font-mono-num text-[#24243A]">
                    {shippingCost === 0 ? 'Free' : formatMoney(shippingCost, activeCurrency)}
                  </dd>
                </div>
                {paymentMethod === 'cod' && (
                  <div className="flex justify-between">
                    <dt className="text-[#73758A]">COD Handling Fee</dt>
                    <dd className="font-mono-num text-[#24243A]">
                      {activeCodFee === 0 ? 'Free' : formatMoney(activeCodFee, activeCurrency)}
                    </dd>
                  </div>
                )}
                {taxAmount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#73758A]">Estimated Taxes</dt>
                    <dd className="font-mono-num text-[#24243A]">
                      {formatMoney(taxAmount, activeCurrency)}
                    </dd>
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <dt>Coupon ({appliedCoupon?.code})</dt>
                    <dd className="font-mono-num">
                      -{formatMoney(couponDiscount, activeCurrency)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-base pt-2.5 border-t border-[#E7E7F0]">
                  <dt className="text-[#24243A]">Final Payable</dt>
                  <dd className="font-mono-num text-[#6254E8]">
                    {formatMoney(finalPayable, activeCurrency)}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl bg-[#EEF4FF] p-3.5 text-[11px] text-[#24243A] space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6254E8]" />
                  Safe Checkout Protection
                </div>
                <p className="text-[#73758A] leading-relaxed">
                  Orders are protected with idempotency deduplication, server-side COD verification, and zero storage of raw card or banking credentials.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
