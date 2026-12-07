import type { OrderStatus } from '../../../src/types/ssa';

export const STANDARD_TIMELINE_STAGES: Array<{ status: OrderStatus; label: string }> = [
  { status: 'order_placed', label: 'Order placed' },
  { status: 'order_confirmed', label: 'Order confirmed' },
  { status: 'processing', label: 'Processing' },
  { status: 'packed', label: 'Packed' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'out_for_delivery', label: 'Out for delivery' },
  { status: 'delivered', label: 'Delivered' },
];

export const EXCEPTION_STATUSES: Record<string, string> = {
  redirected_to_marketplace: 'Redirected to official marketplace',
  cancelled: 'Cancelled',
  return_requested: 'Return requested',
  returned: 'Returned',
  refund_initiated: 'Refund initiated',
  refunded: 'Refunded',
  delivery_failed: 'Delivery failed',
};

export function buildOfficialCourierUrl(courier: string, trackingNumber: string): string {
  const cleanNum = encodeURIComponent(trackingNumber.trim());
  const normalized = courier.trim().toLowerCase();
  if (normalized.includes('delhivery')) {
    return `https://www.delhivery.com/track-v2/package/${cleanNum}`;
  }
  if (normalized.includes('bluedart') || normalized.includes('blue dart')) {
    return `https://www.bluedart.com/tracking?trackno=${cleanNum}`;
  }
  if (normalized.includes('ekart')) {
    return `https://ekartlogistics.com/ekartlogistics-web/shipmenttrack/${cleanNum}`;
  }
  if (normalized.includes('india post')) {
    return `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx`;
  }
  if (normalized.includes('dhl')) {
    return `https://www.dhl.com/in-en/home/tracking.html?tracking-id=${cleanNum}`;
  }
  if (normalized.includes('fedex')) {
    return `https://www.fedex.com/fedextrack/?trknbr=${cleanNum}`;
  }
  if (normalized.includes('amazon')) {
    return `https://www.amazon.in/gp/your-account/order-history`;
  }
  return `https://parcelsapp.com/en/tracking/${cleanNum}`;
}
