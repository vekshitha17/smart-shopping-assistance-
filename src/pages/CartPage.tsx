import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import { formatMoney } from '../utils/ssaLogic';
import { ProductImage } from '../components/ProductImage';

export function CartPage() {
  const {
    user,
    cart,
    updateCartItemState,
    removeCartItemState,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponResult, setCouponResult] = useState<{
    valid: boolean;
    discountAmount: number;
    reason: string;
    code: string;
  } | null>(null);

  const selectedItems = useMemo(
    () => cart.filter((item) => item.selected !== false),
    [cart],
  );

  const activeCurrency = selectedItems[0]?.listing?.currency || cart[0]?.listing?.currency || 'INR';
  const primaryMarketplaceId = selectedItems[0]?.listing?.marketplaceId;

  const subtotal = useMemo(
    () => selectedItems.reduce((sum, i) => sum + (i.listing?.price || 0) * i.quantity, 0),
    [selectedItems],
  );
  const shipping = useMemo(
    () => selectedItems.reduce((sum, i) => sum + (i.listing?.shippingCost || 0), 0),
    [selectedItems],
  );
  const estimatedTax = useMemo(
    () => selectedItems.reduce((sum, i) => sum + (i.listing?.taxAmount || 0) * i.quantity, 0),
    [selectedItems],
  );
  const couponDiscount = couponResult?.valid ? couponResult.discountAmount : 0;
  const estimatedTotal = Math.max(0, subtotal + shipping + estimatedTax - couponDiscount);

  const codHintEligible =
    selectedItems.length > 0 &&
    selectedItems.every((i) => i.listing?.codEligible !== false) &&
    subtotal <= 50000;

  async function handleValidateCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim() || selectedItems.length === 0) return;
    try {
      const res = await ssaApi.validateCoupon({
        code: couponInput.trim(),
        subtotal,
        marketplaceId: primaryMarketplaceId,
      });
      setCouponResult({
        valid: res.valid,
        discountAmount: res.discountAmount,
        reason: res.reason,
        code: couponInput.trim().toUpperCase(),
      });
      showToast(res.reason, res.valid ? 'success' : 'error');
    } catch (err) {
      setCouponResult(null);
      showToast(extractApiError(err), 'error');
    }
  }

  function handleProceedToCheckout() {
    if (selectedItems.length === 0) {
      showToast('Select at least one cart item to proceed to checkout.', 'error');
      return;
    }
    if (!user) {
      navigate('/login', {
        state: {
          from: '/checkout',
          message:
            'Sign in or register to proceed to checkout. Your cart items will be merged into your account automatically.',
        },
      });
      return;
    }
    navigate('/checkout', {
      state: {
        couponCode: couponResult?.valid ? couponResult.code : undefined,
      },
    });
  }

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
              Unified Multi-Store Cart
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A] mt-0.5">
              Smart Shopping Cart ({cart.reduce((sum, i) => sum + i.quantity, 0)})
            </h1>
            <p className="text-sm text-[#73758A] mt-1">
              Review quantities, select items for checkout, apply verified promo codes, and proceed to secure 5-stage checkout.
            </p>
          </div>
          <Link
            to="/products"
            className="px-4 py-2 rounded-xl border border-[#E7E7F0] bg-white text-xs font-semibold text-[#24243A] hover:bg-[#F2EFFF]"
          >
            Continue Shopping
          </Link>
        </div>

        {!user && cart.length > 0 && (
          <div className="rounded-xl border border-[#D4CEFA] bg-[#F2EFFF] p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#24243A]">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#6254E8] shrink-0" aria-hidden="true" />
              <span>
                <strong>Guest Cart Active:</strong> You can add and edit items now. Sign in or create an account when clicking <strong>Proceed to Checkout</strong> — your items will merge automatically without losing anything.
              </span>
            </div>
            <Link
              to="/login"
              state={{ from: '/checkout' }}
              className="px-3.5 py-1.5 rounded-lg bg-[#6254E8] text-white font-semibold hover:bg-[#5144D4]"
            >
              Sign in now
            </Link>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="rounded-2xl border border-[#E7E7F0] bg-white p-12 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#6254E8] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#24243A]">
              Your Smart Shopping Cart is empty
            </h2>
            <p className="text-sm text-[#73758A]">
              Explore 95+ products across 85+ brands, compare offers, and add your picks here.
            </p>
            <Link
              to="/products"
              className="inline-block px-6 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Cart Item List */}
            <div className="lg:col-span-8 space-y-3.5">
              <div className="bg-white rounded-2xl border border-[#E7E7F0] overflow-hidden">
                <div className="px-5 py-3.5 bg-[#F8F9FC] border-b border-[#E7E7F0] flex items-center justify-between text-xs text-[#73758A]">
                  <span>
                    <strong className="text-[#24243A]">{selectedItems.length}</strong> of{' '}
                    {cart.length} items selected for checkout
                  </span>
                  <span>Demonstration Catalog Pricing</span>
                </div>

                <div className="divide-y divide-[#E7E7F0]">
                  {cart.map((item) => {
                    const checked = item.selected !== false;
                    return (
                      <div key={item.id} className="p-5 flex gap-4 items-start">
                        <input
                          type="checkbox"
                          aria-label={`Select ${item.product?.name || 'item'} for checkout`}
                          checked={checked}
                          onChange={(e) =>
                            void updateCartItemState(item.id, { selected: e.target.checked })
                          }
                          className="mt-2 accent-[#6254E8] w-4 h-4 shrink-0 cursor-pointer"
                        />

                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-[#E7E7F0] bg-[#F8F9FC] shrink-0">
                          <ProductImage
                            src={item.listing?.imageUrl || item.product?.images[0] || ''}
                            alt={item.product?.name || 'Product'}
                            title={item.product?.name || 'Product'}
                          />
                        </div>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6254E8]">
                              {item.product?.brand} ·{' '}
                              {item.marketplace?.name || item.listing?.marketplaceName}
                            </span>
                            {item.listing?.codEligible !== false ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                                <Banknote className="w-3 h-3" /> COD Eligible
                              </span>
                            ) : (
                              <span className="text-[11px] text-amber-800 font-medium">
                                Prepaid Only
                              </span>
                            )}
                          </div>

                          <Link
                            to={`/products/${item.productId}`}
                            className="font-semibold text-sm sm:text-base text-[#24243A] hover:text-[#6254E8] line-clamp-1 block"
                          >
                            {item.product?.name}
                          </Link>

                          <div className="text-xs text-[#73758A] flex flex-wrap gap-x-3 gap-y-0.5">
                            <span>Variant: {item.selectedVariant}</span>
                            <span>Seller: {item.listing?.seller}</span>
                            <span>
                              Delivery:{' '}
                              {item.listing?.shippingCost
                                ? formatMoney(item.listing.shippingCost, item.listing.currency)
                                : 'Free'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <span className="font-mono-num text-base font-semibold text-[#24243A]">
                              {formatMoney(
                                (item.listing?.price || 0) * item.quantity,
                                item.listing?.currency || 'INR',
                              )}
                            </span>

                            <div className="flex items-center gap-2">
                              <div className="inline-flex items-center border border-[#E7E7F0] rounded-lg bg-[#F8F9FC]">
                                <button
                                  type="button"
                                  aria-label="Decrease quantity"
                                  onClick={() =>
                                    item.quantity <= 1
                                      ? void removeCartItemState(item.id)
                                      : void updateCartItemState(item.id, {
                                          quantity: item.quantity - 1,
                                        })
                                  }
                                  className="p-1.5 text-[#73758A] hover:text-[#24243A] cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="px-3 text-xs font-mono-num font-semibold text-[#24243A]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label="Increase quantity"
                                  onClick={() =>
                                    void updateCartItemState(item.id, {
                                      quantity: Math.min(20, item.quantity + 1),
                                    })
                                  }
                                  className="p-1.5 text-[#73758A] hover:text-[#24243A] cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <button
                                type="button"
                                aria-label="Remove item"
                                onClick={() => void removeCartItemState(item.id)}
                                className="p-1.5 rounded-lg text-[#73758A] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order Summary & Proceed to Checkout */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-5 sticky top-24">
                <h2 className="font-display text-xl font-semibold text-[#24243A]">
                  Order Summary
                </h2>

                <form onSubmit={handleValidateCoupon} className="space-y-2">
                  <label className="text-xs font-medium text-[#24243A] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#6254E8]" aria-hidden="true" />
                    Have a promo code?
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="e.g. HDFCELEC10"
                      className="flex-1 rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num uppercase text-[#24243A]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#F2EFFF] text-[#6254E8] text-xs font-semibold hover:bg-[#E7E2FF] cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {couponResult && (
                    <p
                      className={`text-xs ${
                        couponResult.valid ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {couponResult.reason}
                    </p>
                  )}
                </form>

                <dl className="space-y-2.5 text-sm border-y border-[#E7E7F0] py-4">
                  <div className="flex justify-between">
                    <dt className="text-[#73758A]">Subtotal</dt>
                    <dd className="font-mono-num text-[#24243A]">
                      {formatMoney(subtotal, activeCurrency)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#73758A]">Estimated Delivery</dt>
                    <dd className="font-mono-num text-[#24243A]">
                      {shipping === 0 ? 'Free' : formatMoney(shipping, activeCurrency)}
                    </dd>
                  </div>
                  {estimatedTax > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-[#73758A]">Estimated Taxes</dt>
                      <dd className="font-mono-num text-[#24243A]">
                        {formatMoney(estimatedTax, activeCurrency)}
                      </dd>
                    </div>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <dt>Coupon ({couponResult?.code})</dt>
                      <dd className="font-mono-num">
                        -{formatMoney(couponDiscount, activeCurrency)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-base pt-2.5 border-t border-[#E7E7F0]">
                    <dt className="text-[#24243A]">Estimated Total</dt>
                    <dd className="font-mono-num text-[#6254E8]">
                      {formatMoney(estimatedTotal, activeCurrency)}
                    </dd>
                  </div>
                </dl>

                <div className="rounded-xl bg-[#EEF4FF] p-3 text-xs text-[#24243A] space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#6254E8]" />
                    Payment Options at Checkout
                  </div>
                  <p className="text-[11px] text-[#73758A] leading-relaxed">
                    Choose UPI, Debit/Credit Card (hosted checkout), or{' '}
                    {codHintEligible
                      ? 'Cash on Delivery (COD eligible for domestic India PIN codes).'
                      : 'Cash on Delivery (unavailable for items above ₹50,000 or non-COD sellers).'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={selectedItems.length === 0}
                  onClick={handleProceedToCheckout}
                  className="w-full py-3 rounded-xl bg-[#6254E8] text-white text-sm font-semibold hover:bg-[#5144D4] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {user ? 'Proceed to Checkout' : 'Sign In & Proceed to Checkout'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
