import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ssaApi } from '../services/api';
import { formatMoney } from '../utils/ssaLogic';
import type { OrderRecord, PaymentRecord, TrackingEvent } from '../types/ssa';
import { ProductImage } from '../components/ProductImage';

export function OrderConfirmationPage() {
  const { id } = useParams();
  const { user, authReady } = useApp();
  const location = useLocation();
  const navState = (location.state as {
    disclaimer?: string;
    externalCheckoutUrls?: Array<{ productName: string; url: string }>;
  } | null) || null;

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [events, setEvents] = useState<TrackingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user || !id) return;
    let active = true;
    ssaApi
      .getOrderDetail(id)
      .then((res) => {
        if (!active) return;
        setOrder(res.order);
        setPayment(res.payment);
        setEvents(res.events);
      })
      .catch(() => {
        if (active) setError('Order not found or you do not have access to view it.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user, id]);

  if (!authReady) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-14 px-4">
        <div className="max-w-3xl mx-auto h-64 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: `/orders/${id}/confirmation` }} replace />;
  }

  if (loading) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-14 px-4">
        <div className="max-w-3xl mx-auto h-72 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-16 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#E7E7F0] p-10 text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#24243A]">
            {error || 'Order unavailable'}
          </h1>
          <Link
            to="/orders"
            className="inline-block px-5 py-2.5 rounded-lg bg-[#6254E8] text-white text-sm font-medium"
          >
            Go to My Orders
          </Link>
        </div>
      </div>
    );
  }

  const isConfirmed =
    order.orderStatus === 'order_confirmed' || order.paymentStatus === 'paid';
  const externalUrls =
    navState?.externalCheckoutUrls ||
    order.items.map((item) => ({ productName: item.productName, url: item.officialUrl }));

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Confirmation Hero Banner */}
        <div className="bg-white rounded-2xl border border-[#E7E7F0] p-6 sm:p-8 space-y-4">
          <div className="flex items-start gap-4">
            <span
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isConfirmed
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-[#F2EFFF] text-[#6254E8] border border-[#DFD8FA]'
              }`}
            >
              {isConfirmed ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <Clock className="w-6 h-6" />
              )}
            </span>
            <div className="space-y-1 flex-1">
              <div className="text-xs font-mono-num font-semibold text-[#6254E8]">
                Order ID: {order.id} · Ref: {order.orderReference}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24243A]">
                {order.paymentMethod === 'cod'
                  ? 'Order Confirmed — Cash on Delivery'
                  : order.paymentStatus === 'paid'
                    ? 'Payment Verified & Order Confirmed'
                    : 'Order Saved — Complete Official Payment'}
              </h1>
              <p className="text-sm text-[#73758A]">
                Placed on {new Date(order.createdAt).toLocaleString('en-IN')} · Estimated delivery:{' '}
                <span className="font-medium text-[#24243A]">{order.estimatedDelivery}</span>
              </p>
            </div>
          </div>

          {navState?.disclaimer && (
            <div className="rounded-xl bg-[#EEF4FF] border border-[#D4E2FF] px-4 py-3 text-xs text-[#24243A]">
              {navState.disclaimer}
            </div>
          )}

          {order.checkoutMode === 'external_marketplace_redirect' && (
            <div className="rounded-xl border border-[#E7E7F0] bg-[#F2EFFF]/50 p-4 space-y-3">
              <div className="text-xs font-semibold text-[#24243A]">
                Complete payment directly on official {order.marketplaceName} product page(s):
              </div>
              <div className="flex flex-wrap gap-2">
                {externalUrls.map((u) => (
                  <a
                    key={u.productName + u.url}
                    href={u.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#24243A] text-white text-xs font-medium hover:bg-[#3A3A58]"
                  >
                    Open {order.marketplaceName}: {u.productName}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/tracking?orderId=${encodeURIComponent(order.id)}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
            >
              <Truck className="w-4 h-4" />
              Track Package
            </Link>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#E7E7F0] bg-white text-[#24243A] text-sm font-medium hover:bg-[#F2EFFF]"
            >
              <Package className="w-4 h-4 text-[#6254E8]" />
              View All My Orders
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#E7E7F0] text-[#73758A] text-sm font-medium hover:text-[#24243A]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#E7E7F0] p-5 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#73758A] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#6254E8]" /> Delivery Address
            </div>
            <div className="font-semibold text-sm text-[#24243A]">
              {order.deliveryAddress.fullName}
            </div>
            <p className="text-xs text-[#73758A]">
              {order.deliveryAddress.line1}, {order.deliveryAddress.city},{' '}
              {order.deliveryAddress.state} {order.deliveryAddress.postalCode},{' '}
              {order.deliveryAddress.country}
            </p>
            <p className="text-xs text-[#73758A] font-mono-num">
              Phone: {order.deliveryAddress.phone}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E7E7F0] p-5 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#73758A] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#6254E8]" /> Payment &amp; Status
            </div>
            <div className="text-sm font-semibold text-[#24243A] uppercase">
              Method: {order.paymentMethod}
              {order.upiApp ? ` (${order.upiApp})` : ''}
              {order.cardNetwork ? ` (${order.cardNetwork})` : ''}
            </div>
            <div className="text-xs text-[#73758A] capitalize">
              Payment Status:{' '}
              <span className="font-semibold text-[#24243A]">
                {order.paymentStatus.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="text-xs text-[#73758A] capitalize">
              Order Status:{' '}
              <span className="font-semibold text-[#6254E8]">
                {order.orderStatus.replace(/_/g, ' ')}
              </span>
            </div>
            {payment && (
              <div className="text-[11px] font-mono-num text-[#73758A]">
                Ref: {payment.paymentReference}
              </div>
            )}
          </div>
        </div>

        {/* Ordered Items & Cost Summary */}
        <div className="bg-white rounded-2xl border border-[#E7E7F0] p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-[#24243A]">
            Ordered Items ({order.items.length})
          </h2>
          <div className="divide-y divide-[#E7E7F0]">
            {order.items.map((item, idx) => (
              <div key={item.productId + idx} className="py-3.5 first:pt-0 flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg border border-[#E7E7F0] bg-[#F8F9FC] overflow-hidden shrink-0">
                  <ProductImage src={item.imageUrl} alt={item.productName} title={item.productName} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-[#24243A] truncate">
                    {item.productName}
                  </div>
                  <div className="text-xs text-[#73758A]">
                    {item.brand ? `${item.brand} · ` : ''}Variant: {item.variant} · Qty:{' '}
                    {item.quantity}
                    {item.seller ? ` · Seller: ${item.seller}` : ''}
                  </div>
                </div>
                <div className="font-mono-num text-sm font-semibold text-[#24243A]">
                  {formatMoney(item.unitPrice * item.quantity, item.currency)}
                </div>
              </div>
            ))}
          </div>

          <dl className="border-t border-[#E7E7F0] pt-4 space-y-1.5 text-sm max-w-xs ml-auto">
            <div className="flex justify-between">
              <dt className="text-[#73758A]">Subtotal</dt>
              <dd className="font-mono-num text-[#24243A]">
                {formatMoney(order.subtotal, order.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#73758A]">Shipping</dt>
              <dd className="font-mono-num text-[#24243A]">
                {order.shippingCost === 0 ? 'Free' : formatMoney(order.shippingCost, order.currency)}
              </dd>
            </div>
            {(order.codFee || 0) > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#73758A]">COD Fee</dt>
                <dd className="font-mono-num text-[#24243A]">
                  {formatMoney(order.codFee || 0, order.currency)}
                </dd>
              </div>
            )}
            {order.taxAmount > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#73758A]">Tax</dt>
                <dd className="font-mono-num text-[#24243A]">
                  {formatMoney(order.taxAmount, order.currency)}
                </dd>
              </div>
            )}
            {order.couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Coupon ({order.couponCode})</dt>
                <dd className="font-mono-num">
                  -{formatMoney(order.couponDiscount, order.currency)}
                </dd>
              </div>
            )}
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-[#E7E7F0]">
              <dt className="text-[#24243A]">Total</dt>
              <dd className="font-mono-num text-[#6254E8]">
                {formatMoney(order.totalAmount, order.currency)}
              </dd>
            </div>
          </dl>

          {events.length > 0 && (
            <div className="border-t border-[#E7E7F0] pt-4 text-xs text-[#73758A]">
              Latest timeline event:{' '}
              <span className="font-medium text-[#24243A]">{events[events.length - 1].description}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
