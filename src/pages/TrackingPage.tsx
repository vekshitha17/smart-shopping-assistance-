import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, ExternalLink, Package, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type { OrderRecord, OrderStatus, TrackingEvent } from '../types/ssa';
import { formatMoney } from '../utils/ssaLogic';

const PRIMARY_STAGES: Array<{ key: OrderStatus; label: string }> = [
  { key: 'order_placed', label: 'Order Placed' },
  { key: 'order_confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const ALL_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: 'redirected_to_marketplace', label: 'Redirected to Marketplace' },
  { value: 'pending_payment', label: 'Pending Payment' },
  { value: 'order_placed', label: 'Order Placed' },
  { value: 'order_confirmed', label: 'Order Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'return_requested', label: 'Return Requested' },
  { value: 'returned', label: 'Returned' },
  { value: 'refund_initiated', label: 'Refund Initiated' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'delivery_failed', label: 'Delivery Failed' },
];

export function TrackingPage() {
  const { user, authReady, showToast } = useApp();
  const [searchParams] = useSearchParams();
  const requestedOrderId = searchParams.get('orderId') || '';

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [events, setEvents] = useState<TrackingEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const [courier, setCourier] = useState('Delhivery');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [status, setStatus] = useState<OrderStatus>('shipped');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setLoading(false);
      return;
    }
    let active = true;
    ssaApi
      .getOrders()
      .then((res) => {
        if (!active) return;
        setOrders(res.orders);
        if (requestedOrderId && res.orders.some((o) => o.id === requestedOrderId)) {
          setSelectedOrderId(requestedOrderId);
        } else if (res.orders[0]) {
          setSelectedOrderId(res.orders[0].id);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user, requestedOrderId]);

  useEffect(() => {
    if (!user || !selectedOrderId) return;
    let active = true;
    ssaApi
      .getOrderTracking(selectedOrderId)
      .then((res) => {
        if (!active) return;
        setSelectedOrder(res.order);
        setEvents(res.events);
        setCourier(res.order.courier || 'Delhivery');
        setTrackingNumber(res.order.trackingNumber || '');
        setLocation(res.order.deliveryAddress.city || '');
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, selectedOrderId]);

  async function handleManualUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const res = await ssaApi.addManualTrackingUpdate(selectedOrder.id, {
        courier: courier.trim(),
        trackingNumber: trackingNumber.trim(),
        status,
        location: location.trim(),
        description: description.trim() || undefined,
      });
      setSelectedOrder(res.order);
      setEvents(res.events);
      setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      setDescription('');
      showToast('Manual tracking update recorded.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setUpdating(false);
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
      <div className="bg-[#F8F9FC] min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 text-center bg-white rounded-2xl border border-[#E7E7F0] p-10 space-y-4">
          <Truck className="w-10 h-10 text-[#6254E8] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold text-[#24243A]">
            Sign in to track your orders
          </h1>
          <p className="text-sm text-[#73758A]">
            View confirmed orders, link courier tracking IDs, and open official carrier tracking pages.
          </p>
          <Link
            to="/login"
            state={{ from: '/tracking' }}
            className="inline-block px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  const currentStageIndex = selectedOrder
    ? PRIMARY_STAGES.findIndex((s) => s.key === selectedOrder.orderStatus)
    : -1;

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8]">
              Unified Delivery Timeline
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A] mt-0.5">
              Order &amp; Package Tracking
            </h1>
            <p className="text-sm text-[#73758A] mt-1">
              Customer-entered tracking entries are explicitly tagged{' '}
              <span className="font-mono-num text-[#24243A]">manual_customer_entry</span> alongside direct links to official courier portals.
            </p>
          </div>
          <Link
            to="/orders"
            className="px-4 py-2 rounded-xl border border-[#E7E7F0] bg-white text-xs font-semibold text-[#24243A] hover:bg-[#F2EFFF]"
          >
            View All My Orders
          </Link>
        </div>

        {loading ? (
          <div className="h-64 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-[#E7E7F0] bg-white p-12 text-center space-y-3">
            <Package className="w-10 h-10 text-[#6254E8] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#24243A]">
              No tracked orders yet
            </h2>
            <p className="text-sm text-[#73758A]">
              Complete checkout from your Smart Shopping Cart to track deliveries here.
            </p>
            <Link
              to="/products"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
            >
              Shop &amp; Compare
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            <aside className="lg:col-span-4 space-y-3">
              {orders.map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setSelectedOrderId(ord.id)}
                  className={`w-full text-left rounded-xl border p-4 bg-white transition-all cursor-pointer ${
                    selectedOrderId === ord.id
                      ? 'border-[#6254E8] ring-1 ring-[#6254E8]/25 bg-[#F2EFFF]/30'
                      : 'border-[#E7E7F0] hover:border-[#C5BDF2]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num font-semibold text-[#6254E8]">{ord.id}</span>
                    <span className="text-[#73758A] uppercase font-medium">
                      {ord.paymentMethod}
                    </span>
                  </div>
                  <div className="font-semibold text-sm text-[#24243A] mt-1 line-clamp-1">
                    {ord.items.map((i) => i.productName).join(', ')}
                  </div>
                  <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-[#E7E7F0]">
                    <span className="font-mono-num font-semibold text-[#24243A]">
                      {formatMoney(ord.totalAmount, ord.currency)}
                    </span>
                    <span className="capitalize px-2 py-0.5 rounded-md bg-[#EEF4FF] text-[#24243A] font-medium">
                      {ord.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                </button>
              ))}
            </aside>

            {selectedOrder && (
              <section className="lg:col-span-8 space-y-6">
                <div className="rounded-2xl border border-[#E7E7F0] bg-white p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E7F0] pb-4">
                    <div>
                      <div className="font-mono-num text-xs text-[#6254E8] font-semibold">
                        Order {selectedOrder.id} · Ref: {selectedOrder.orderReference}
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-[#24243A] mt-1">
                        {selectedOrder.marketplaceName}
                      </h2>
                      <p className="text-xs text-[#73758A] mt-0.5">
                        Method: <span className="uppercase font-medium text-[#24243A]">{selectedOrder.paymentMethod}</span> · Payment:{' '}
                        <span className="capitalize">{selectedOrder.paymentStatus.replace(/_/g, ' ')}</span> · Destination:{' '}
                        {selectedOrder.deliveryAddress.city}, {selectedOrder.deliveryAddress.postalCode}
                      </p>
                    </div>
                    {selectedOrder.courierTrackingUrl && (
                      <a
                        href={selectedOrder.courierTrackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#24243A] text-white text-xs font-medium hover:bg-[#3A3A58]"
                      >
                        Open Official {selectedOrder.courier} Tracking
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {/* 7-Stage Progress Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
                    {PRIMARY_STAGES.map((stage, idx) => {
                      const reached = currentStageIndex >= idx && currentStageIndex !== -1;
                      return (
                        <div
                          key={stage.key}
                          className={`rounded-xl border p-2.5 text-center space-y-1 ${
                            reached
                              ? 'bg-[#F2EFFF] border-[#6254E8] text-[#24243A]'
                              : 'bg-[#F8F9FC] border-[#E7E7F0] text-[#73758A]'
                          }`}
                        >
                          {reached ? (
                            <CheckCircle2 className="w-4 h-4 mx-auto text-[#6254E8]" aria-hidden="true" />
                          ) : (
                            <Clock className="w-4 h-4 mx-auto" aria-hidden="true" />
                          )}
                          <div className="text-[11px] font-medium leading-tight">{stage.label}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Event Timeline */}
                  <div className="space-y-3">
                    <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#73758A]">
                      Tracking Timeline Events ({events.length})
                    </h3>
                    <div className="space-y-2.5">
                      {events.map((evt) => (
                        <div
                          key={evt.id}
                          className="rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-[#24243A] capitalize">
                              {evt.status.replace(/_/g, ' ')} — {evt.location}
                            </div>
                            <p className="text-[#73758A] mt-0.5">{evt.description}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono-num text-[11px] text-[#73758A]">
                              {new Date(evt.eventDate).toLocaleString('en-IN')}
                            </div>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#EEF4FF] text-[#6254E8] font-mono-num text-[10px]">
                              {evt.source}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Manual Courier & Status Update Form */}
                <form
                  onSubmit={handleManualUpdate}
                  className="rounded-2xl border border-[#E7E7F0] bg-white p-6 space-y-4"
                >
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#24243A]">
                      Link Courier Tracking ID / Record Manual Update
                    </h3>
                    <p className="text-xs text-[#73758A]">
                      Enter your courier name and AWB tracking ID received from {selectedOrder.marketplaceName} to generate an official carrier link.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={courier}
                      onChange={(e) => setCourier(e.target.value)}
                      className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs bg-white text-[#24243A]"
                    >
                      <option value="Delhivery">Delhivery</option>
                      <option value="Blue Dart">Blue Dart</option>
                      <option value="DTDC">DTDC</option>
                      <option value="India Post">India Post</option>
                      <option value="Ekart">Ekart Logistics</option>
                      <option value="Amazon Shipping">Amazon Shipping</option>
                      <option value="DHL">DHL Express</option>
                      <option value="FedEx">FedEx</option>
                    </select>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Courier Tracking / AWB Number"
                      className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs font-mono-num text-[#24243A]"
                    />
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as OrderStatus)}
                      className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs bg-white text-[#24243A]"
                    >
                      {ALL_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Current Hub / City"
                      className="rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs text-[#24243A]"
                    />
                  </div>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional note (e.g. Dispatched from Bengaluru fulfillment hub)"
                    className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-xs text-[#24243A]"
                  />
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-5 py-2 rounded-xl bg-[#6254E8] text-white text-xs font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
                  >
                    {updating ? 'Saving...' : 'Save Tracking Update'}
                  </button>
                </form>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
