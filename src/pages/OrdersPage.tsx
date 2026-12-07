import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ExternalLink,
  Package,
  RotateCcw,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import { formatMoney } from '../utils/ssaLogic';
import type { OrderRecord, PaymentRecord } from '../types/ssa';
import { ProductImage } from '../components/ProductImage';

export function OrdersPage() {
  const { user, authReady, showToast } = useApp();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    Promise.all([ssaApi.getOrders(), ssaApi.getPayments()])
      .then(([ordRes, payRes]) => {
        if (!active) return;
        setOrders(ordRes.orders);
        setPayments(payRes.payments);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  async function handleCancel(orderId: string) {
    setBusyId(orderId);
    try {
      const res = await ssaApi.cancelOrder(orderId, 'Cancelled by customer from My Orders');
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      showToast(`Order ${orderId} has been cancelled.`, 'info');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReturn(orderId: string) {
    setBusyId(orderId);
    try {
      const res = await ssaApi.requestOrderReturn(
        orderId,
        'Return requested by customer from My Orders',
      );
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      showToast(`Return request submitted for ${orderId}.`, 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  }

  if (!authReady) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-14 px-4">
        <div className="max-w-5xl mx-auto h-64 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: '/orders', message: 'Sign in to view your saved order history.' }}
        replace
      />
    );
  }

  const paymentByOrderId = new Map(payments.map((p) => [p.orderId, p]));

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
              Order History &amp; Receipts
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#24243A] mt-0.5">
              My Orders ({orders.length})
            </h1>
            <p className="text-sm text-[#73758A] mt-1">
              Review all COD, Razorpay, and official marketplace checkout orders saved to your account.
            </p>
          </div>
          <Link
            to="/tracking"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F2EFFF] text-[#6254E8] text-xs font-semibold hover:bg-[#E7E2FF]"
          >
            <Truck className="w-4 h-4" />
            Open Package Tracker
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-[#E7E7F0] bg-white p-12 text-center space-y-4">
            <Package className="w-10 h-10 text-[#6254E8] mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-[#24243A]">
              You have not placed any orders yet
            </h2>
            <p className="text-sm text-[#73758A]">
              Explore our multi-brand catalog, compare prices across marketplaces, and complete checkout.
            </p>
            <Link
              to="/products"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const payment = paymentByOrderId.get(order.id);
              const canCancel = ![
                'shipped',
                'out_for_delivery',
                'delivered',
                'cancelled',
                'returned',
                'refunded',
              ].includes(order.orderStatus);
              const canReturn = order.orderStatus === 'delivered';

              return (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#E7E7F0] overflow-hidden"
                >
                  <div className="px-5 py-3.5 bg-[#F8F9FC] border-b border-[#E7E7F0] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                      <div>
                        <span className="text-[#73758A]">Order ID: </span>
                        <span className="font-mono-num font-semibold text-[#6254E8]">
                          {order.id}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#73758A]">Date: </span>
                        <span className="text-[#24243A]">
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#73758A]">Payment: </span>
                        <span className="uppercase font-semibold text-[#24243A]">
                          {order.paymentMethod}
                        </span>{' '}
                        <span className="capitalize text-[#73758A]">
                          ({order.paymentStatus.replace(/_/g, ' ')})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-md font-semibold capitalize ${
                          order.orderStatus === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : order.orderStatus === 'delivered' ||
                                order.orderStatus === 'order_confirmed'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-[#EEF4FF] text-[#24243A] border border-[#D4E2FF]'
                        }`}
                      >
                        {order.orderStatus.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono-num font-semibold text-sm text-[#24243A]">
                        {formatMoney(order.totalAmount, order.currency)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="divide-y divide-[#E7E7F0]">
                      {order.items.map((item, idx) => (
                        <div
                          key={item.productId + idx}
                          className="py-3 first:pt-0 last:pb-0 flex items-center gap-4"
                        >
                          <div className="w-16 h-16 rounded-lg border border-[#E7E7F0] bg-[#F8F9FC] overflow-hidden shrink-0">
                            <ProductImage
                              src={item.imageUrl}
                              alt={item.productName}
                              title={item.productName}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/products/${item.productId}`}
                              className="font-semibold text-sm text-[#24243A] hover:text-[#6254E8] line-clamp-1"
                            >
                              {item.productName}
                            </Link>
                            <div className="text-xs text-[#73758A]">
                              {item.variant} · Qty {item.quantity} · {order.marketplaceName}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono-num text-sm font-semibold text-[#24243A]">
                              {formatMoney(item.unitPrice * item.quantity, item.currency)}
                            </div>
                            <a
                              href={item.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#6254E8] hover:underline"
                            >
                              Official Listing <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7E7F0] text-xs">
                      <div className="text-[#73758A] space-y-0.5">
                        <div>
                          Delivering to{' '}
                          <span className="font-medium text-[#24243A]">
                            {order.deliveryAddress.fullName}
                          </span>
                          , {order.deliveryAddress.city} ({order.deliveryAddress.postalCode})
                        </div>
                        {payment && (
                          <div className="flex items-center gap-1.5 font-mono-num text-[11px]">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#6254E8]" />
                            Payment Ref: {payment.paymentReference}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/orders/${encodeURIComponent(order.id)}/confirmation`}
                          className="px-3.5 py-2 rounded-lg border border-[#E7E7F0] text-[#24243A] font-medium hover:bg-[#F2EFFF]"
                        >
                          Order Receipt
                        </Link>
                        <Link
                          to={`/tracking?orderId=${encodeURIComponent(order.id)}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#6254E8] text-white font-medium hover:bg-[#5144D4]"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Track Package
                        </Link>
                        {canCancel && (
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => void handleCancel(order.id)}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 font-medium hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        )}
                        {canReturn && (
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => void handleReturn(order.id)}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-amber-200 text-amber-800 font-medium hover:bg-amber-50 disabled:opacity-50 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Request Return
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
