import crypto from 'node:crypto';
import type {
  CurrencyCode,
  PaymentGatewayStatus,
  ProductListing,
} from '../../../src/types/ssa';

export const COD_MAX_ORDER_INR = 50000;
export const COD_FREE_THRESHOLD_INR = 999;
export const COD_STANDARD_FEE_INR = 40;

export function getRazorpayConfig(overrides?: {
  keyId?: string;
  keySecret?: string;
  webhookSecret?: string;
}) {
  const keyId = (overrides?.keyId ?? process.env.RAZORPAY_KEY_ID ?? '').trim();
  const keySecret = (overrides?.keySecret ?? process.env.RAZORPAY_KEY_SECRET ?? '').trim();
  const webhookSecret = (overrides?.webhookSecret ?? process.env.RAZORPAY_WEBHOOK_SECRET ?? '').trim();
  const configured = Boolean(
    keyId &&
      keySecret &&
      !keyId.includes('YOUR_') &&
      !keySecret.includes('YOUR_'),
  );
  return {
    configured,
    keyId: configured ? keyId : null,
    keySecret: configured ? keySecret : null,
    webhookSecret: webhookSecret || null,
  };
}

export function getPaymentGatewayStatus(): PaymentGatewayStatus {
  const cfg = getRazorpayConfig();
  return {
    razorpayConfigured: cfg.configured,
    razorpayKeyId: cfg.keyId,
    supportedMethods: ['upi', 'card', 'cod'],
    mode: cfg.configured ? 'razorpay_configured' : 'cod_and_external_marketplace',
  };
}

export interface CodEligibilityResult {
  eligible: boolean;
  codFee: number;
  reason: string;
}

export function evaluateCodEligibility(params: {
  listings: ProductListing[];
  subtotalInr: number;
  country: string;
  postalCode: string;
}): CodEligibilityResult {
  const { listings, subtotalInr, country, postalCode } = params;

  if (country.toUpperCase() !== 'IN') {
    return {
      eligible: false,
      codFee: 0,
      reason: 'Cash on Delivery is available only for domestic delivery addresses within India.',
    };
  }

  if (!/^\d{6}$/.test(postalCode.trim())) {
    return {
      eligible: false,
      codFee: 0,
      reason: 'Enter a valid 6-digit Indian PIN code to verify Cash on Delivery availability.',
    };
  }

  for (const listing of listings) {
    if (listing.currency !== 'INR') {
      return {
        eligible: false,
        codFee: 0,
        reason: 'Cash on Delivery is not available for international cross-border listings.',
      };
    }
    if (listing.codEligible === false) {
      return {
        eligible: false,
        codFee: 0,
        reason:
          listing.codRestrictionReason ||
          'One or more selected items are not eligible for Cash on Delivery.',
      };
    }
  }

  if (subtotalInr > COD_MAX_ORDER_INR) {
    return {
      eligible: false,
      codFee: 0,
      reason: `Cash on Delivery is unavailable for orders above ₹${COD_MAX_ORDER_INR.toLocaleString('en-IN')}. Please pay via UPI or Debit/Credit Card.`,
    };
  }

  const codFee = subtotalInr >= COD_FREE_THRESHOLD_INR ? 0 : COD_STANDARD_FEE_INR;
  return {
    eligible: true,
    codFee,
    reason:
      codFee === 0
        ? 'Eligible for Free Cash on Delivery at your PIN code.'
        : `Cash on Delivery eligible (₹${codFee} handling fee on orders under ₹${COD_FREE_THRESHOLD_INR}).`,
  };
}

export interface RazorpayOrderResult {
  gatewayOrderId: string;
  amountMinor: number;
  currency: CurrencyCode;
  keyId: string;
}

export async function createRazorpayOrder(params: {
  amount: number;
  currency: CurrencyCode;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResult> {
  const cfg = getRazorpayConfig();
  if (!cfg.configured || !cfg.keyId || !cfg.keySecret) {
    throw new Error('Payment gateway credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server.');
  }

  const amountMinor = Math.max(100, Math.round(params.amount * 100));
  const basicAuth = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`, 'utf8').toString('base64');

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountMinor,
      currency: params.currency,
      receipt: params.receipt.slice(0, 40),
      notes: params.notes ?? {},
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Razorpay API error');
    throw new Error(`Payment gateway order creation failed (${response.status}): ${errText.slice(0, 180)}`);
  }

  const data = (await response.json()) as { id?: string; amount?: number; currency?: string };
  if (!data.id) {
    throw new Error('Payment gateway did not return a valid order ID.');
  }

  return {
    gatewayOrderId: data.id,
    amountMinor: data.amount ?? amountMinor,
    currency: (data.currency as CurrencyCode) ?? params.currency,
    keyId: cfg.keyId,
  };
}

export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  keySecretOverride?: string;
}): boolean {
  const secret = (params.keySecretOverride ?? process.env.RAZORPAY_KEY_SECRET ?? '').trim();
  if (!secret || !params.razorpayOrderId || !params.razorpayPaymentId || !params.razorpaySignature) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`, 'utf8')
    .digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(params.razorpaySignature.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string;
  webhookSecretOverride?: string;
}): boolean {
  const secret = (params.webhookSecretOverride ?? process.env.RAZORPAY_WEBHOOK_SECRET ?? '').trim();
  if (!secret || !params.rawBody || !params.signature) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(params.rawBody, 'utf8')
    .digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(params.signature.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
