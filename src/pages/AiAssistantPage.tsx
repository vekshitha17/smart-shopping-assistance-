import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Send, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type { CatalogProductSummary } from '../types/ssa';
import { ProductCard } from '../components/ProductCard';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  model?: string;
  products?: CatalogProductSummary[];
}

const STARTER_PROMPTS = [
  'Best smartphone under ₹20,000 with great battery',
  'Best LEGO gift set for kids under ₹5,000',
  'Dermatologist sunscreen under ₹1,000',
  'Best air fryer under ₹8,000 for Indian cooking',
];

export function AiAssistantPage() {
  const { currency, categories } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am your Gemini-powered Smart Shopping Assistant. Ask me to compare verified listings, find the best value in your budget, or check active coupons across Indian and international stores. Every recommendation is strictly grounded in our verified database.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Budget Advisor Form
  const [budget, setBudget] = useState('35000');
  const [category, setCategory] = useState('All');
  const [preference, setPreference] = useState('High rating, fast delivery, and reliable seller');
  const [budgetReply, setBudgetReply] = useState<string | null>(null);
  const [budgetLoading, setBudgetLoading] = useState(false);

  async function sendChat(text: string) {
    const clean = text.trim();
    if (!clean || sending) return;
    setError(null);
    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: 'user', text: clean }]);
    setInput('');
    setSending(true);
    try {
      const res = await ssaApi.aiChat(clean, currency);
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          model: res.model,
          products: res.recommendedProducts,
        },
      ]);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSending(false);
    }
  }

  async function handleBudgetSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(budget);
    if (!Number.isFinite(num) || num <= 0) return;
    setBudgetLoading(true);
    setError(null);
    try {
      const res = await ssaApi.aiRecommendations({
        budget: num,
        category,
        preference,
        currency,
      });
      setBudgetReply(res.reply);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBudgetLoading(false);
    }
  }

  return (
    <div className="bg-gradient-to-b from-[#F2EFFF] via-[#F8F9FC] to-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Grounded Gemini Shopping Advisor
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A] mt-1">
            AI Shopping Assistant
          </h1>
          <p className="text-sm text-[#73758A] mt-1">
            Get honest recommendations, trade-off summaries, and budget picks anchored exclusively in our catalog ({currency}).
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Chat Panel */}
          <section className="lg:col-span-8 bg-white rounded-2xl border border-[#E4E2F0] flex flex-col overflow-hidden shadow-xs">
            <div className="p-4 border-b border-[#EFEFF8] bg-[#FAF9FE] flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendChat(prompt)}
                  className="text-left text-xs px-3 py-1.5 rounded-lg bg-white border border-[#D8D3EE] text-[#484760] hover:border-[#4F46E5] hover:text-[#25243A] cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="flex-1 p-5 space-y-5 max-h-[560px] overflow-y-auto">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col animate-fade-slide-up ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  } gap-3`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#6254E8] text-white'
                        : 'bg-[#F5F3FC] border border-[#E4E2F0] text-[#25243A]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.products && msg.products.length > 0 && (
                    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {msg.products.map((prod) => (
                        <ProductCard key={prod.id} product={prod} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {sending && (
                <div className="inline-flex items-center gap-2 rounded-2xl bg-[#F5F3FC] border border-[#E4E2F0] px-4 py-2.5 text-xs text-[#5F5E75]">
                  <span>Searching 1,500+ verified products</span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6254E8] animate-typing-dot-1" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6254E8] animate-typing-dot-2" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6254E8] animate-typing-dot-3" />
                  </span>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendChat(input);
              }}
              className="p-4 border-t border-[#E4E2F0] bg-white flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for a product recommendation, budget pick, or store comparison..."
                aria-label="Ask Gemini AI shopping assistant"
                className="flex-1 rounded-lg border border-[#D8D3EE] px-3.5 py-2.5 text-sm text-[#25243A] focus:outline-none focus:border-[#4F46E5]"
              />
              <button
                type="submit"
                disabled={sending || input.trim().length < 2}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-medium hover:bg-[#4338CA] disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                Ask
              </button>
            </form>
          </section>

          {/* Budget Recommendation Calculator */}
          <aside className="lg:col-span-4 space-y-5">
            <form
              onSubmit={handleBudgetSubmit}
              className="rounded-2xl border border-[#E4E2F0] bg-white p-6 space-y-4 shadow-xs"
            >
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#4F46E5]" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-[#25243A]">
                  Budget Finder
                </h2>
              </div>
              <p className="text-xs text-[#5F5E75]">
                Set your maximum budget in <strong className="font-mono-num">{currency}</strong> to get verified picks with pros &amp; cons.
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#484760]">
                  Maximum Budget ({currency})
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-sm font-mono-num"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#484760]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-xs bg-white"
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#484760]">Priorities</label>
                <textarea
                  rows={2}
                  value={preference}
                  onChange={(e) => setPreference(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={budgetLoading}
                className="w-full py-2.5 rounded-lg bg-[#25243A] text-white text-xs font-semibold hover:bg-[#3A3856] disabled:opacity-50 cursor-pointer"
              >
                {budgetLoading ? 'Finding Best Picks...' : 'Find Best Budget Products'}
              </button>

              {budgetReply && (
                <div className="rounded-xl bg-[#E5F0FF]/55 border border-[#C7D7F5] p-4 text-xs text-[#25243A] whitespace-pre-wrap leading-relaxed">
                  {budgetReply}
                </div>
              )}
            </form>

            <div className="rounded-2xl border border-[#E4E2F0] bg-[#DDF5EA]/50 p-5 text-xs text-[#25243A] space-y-2">
              <div className="font-semibold">Honest AI Guarantee</div>
              <p className="text-[#484760] leading-relaxed">
                If a requested brand or model is not currently in our verified catalog, Gemini will state that clearly instead of guessing prices or availability.
              </p>
              <Link to="/products" className="inline-block font-medium text-[#4F46E5] hover:underline">
                Browse full verified catalog →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
