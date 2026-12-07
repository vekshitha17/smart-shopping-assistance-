import type { CurrencyCode, CurrencyRates } from '../../../src/types/ssa';
import { REFERENCE_RATES_FROM_INR } from '../../../src/utils/ssaLogic';

const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour
const SUPPORTED_CODES: CurrencyCode[] = [
  'INR',
  'USD',
  'EUR',
  'GBP',
  'AED',
  'CAD',
  'AUD',
  'SGD',
  'JPY',
];

let cachedRates: CurrencyRates | null = null;
let cachedAt = 0;

export async function getCurrencyRates(forceRefresh = false): Promise<CurrencyRates> {
  const now = Date.now();
  if (!forceRefresh && cachedRates && now - cachedAt < CACHE_TTL_MS) {
    return cachedRates;
  }

  const endpoint =
    process.env.EXCHANGE_RATE_API_URL?.trim() || 'https://open.er-api.com/v6/latest/INR';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(endpoint, { signal: controller.signal });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        rates?: Record<string, number>;
        time_last_update_utc?: string;
      };
      if (json?.rates && typeof json.rates.USD === 'number') {
        const nextRates: Record<CurrencyCode, number> = { ...REFERENCE_RATES_FROM_INR };
        for (const code of SUPPORTED_CODES) {
          const val = json.rates[code];
          if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
            nextRates[code] = val;
          }
        }
        nextRates.INR = 1;
        cachedRates = {
          base: 'INR',
          rates: nextRates,
          source: 'live-api',
          lastUpdated: json.time_last_update_utc
            ? new Date(json.time_last_update_utc).toISOString()
            : new Date().toISOString(),
        };
        cachedAt = now;
        return cachedRates;
      }
    }
  } catch {
    // Fall back cleanly to reference rates with explicit source label
  }

  cachedRates = {
    base: 'INR',
    rates: { ...REFERENCE_RATES_FROM_INR },
    source: 'cached-reference',
    lastUpdated: new Date().toISOString(),
  };
  cachedAt = now;
  return cachedRates;
}
