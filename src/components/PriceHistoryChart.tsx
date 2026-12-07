import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CurrencyCode, CurrencyRates, PriceHistoryPoint } from '../types/ssa';
import { convertAmount, formatMoney } from '../utils/ssaLogic';

interface PriceHistoryChartProps {
  history: PriceHistoryPoint[];
  currency: CurrencyCode;
  rates: CurrencyRates;
}

export function PriceHistoryChart({ history, currency, rates }: PriceHistoryChartProps) {
  if (!history || history.length === 0) {
    return (
      <div className="rounded-xl border border-[#E4E2F0] bg-[#F8F7FC] p-6 text-sm text-[#5F5E75]">
        No verified price history points recorded yet for this product.
      </div>
    );
  }

  const data = [...history]
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))
    .map((pt) => ({
      date: new Date(pt.recordedAt).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
      }),
      price: convertAmount(pt.price, pt.currency, currency, rates.rates),
      marketplace: pt.marketplaceId,
    }));

  return (
    <div className="w-full h-64 bg-white rounded-xl border border-[#E4E2F0] p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EFEFF8" />
          <XAxis dataKey="date" tick={{ fill: '#5F5E75', fontSize: 12 }} />
          <YAxis
            tick={{ fill: '#5F5E75', fontSize: 12 }}
            tickFormatter={(v) => formatMoney(Number(v), currency)}
            width={82}
          />
          <Tooltip
            formatter={(value) => [formatMoney(Number(value), currency), 'Verified Price']}
            contentStyle={{
              borderRadius: '10px',
              border: '1px solid #E4E2F0',
              fontSize: '12px',
            }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#4F46E5"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#4F46E5' }}
            activeDot={{ r: 6, fill: '#25243A' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
