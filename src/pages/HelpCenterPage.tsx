import { useEffect, useState } from 'react';
import { HelpCircle, LifeBuoy, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import type { HelpFaq, SupportTicket } from '../types/ssa';

const ISSUE_CATEGORIES = [
  'Price Comparison Discrepancy',
  'Marketplace Checkout & Redirect',
  'Order Tracking & Courier Update',
  'Coupon Verification Issue',
  'Account & Password Help',
  'General Feedback',
];

export function HelpCenterPage() {
  const { user, token, showToast } = useApp();
  const [faqs, setFaqs] = useState<HelpFaq[]>([]);
  const [sections, setSections] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState('All');

  // AI Help Box
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Support Ticket Form
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [category, setCategory] = useState(ISSUE_CATEGORIES[0]);
  const [orderId, setOrderId] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<SupportTicket | null>(null);
  const [myTickets, setMyTickets] = useState<SupportTicket[]>([]);

  useEffect(() => {
    ssaApi
      .getFaqs({
        q: search.trim() || undefined,
        section: activeSection !== 'All' ? activeSection : undefined,
      })
      .then((res) => {
        setFaqs(res.faqs);
        setSections(res.sections);
      })
      .catch(() => {});
  }, [search, activeSection]);

  useEffect(() => {
    if (!token) return;
    ssaApi
      .getMySupportTickets()
      .then((res) => setMyTickets(res.tickets))
      .catch(() => {});
  }, [token]);

  async function handleAiHelp(e: React.FormEvent) {
    e.preventDefault();
    if (aiQuestion.trim().length < 3) return;
    setAiLoading(true);
    try {
      const res = await ssaApi.aiHelp(aiQuestion.trim());
      setAiAnswer(res.reply);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleTicketSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await ssaApi.createSupportTicket({
        customerName: customerName.trim(),
        email: email.trim(),
        category,
        orderId: orderId.trim() || undefined,
        subject: subject.trim(),
        message: message.trim(),
      });
      setCreatedTicket(res.ticket);
      setMyTickets((prev) => [res.ticket, ...prev]);
      setSubject('');
      setMessage('');
      setOrderId('');
      showToast(`Support ticket ${res.ticket.ticketNumber} submitted.`, 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-gradient-to-b from-[#EEF4FF] via-[#F8F9FC] to-[#F8F9FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6254E8] flex items-center gap-1.5">
              <LifeBuoy className="w-3.5 h-3.5" aria-hidden="true" />
              Customer Support &amp; Documentation
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24243A] mt-1">
              Help Center
            </h1>
            <p className="text-sm text-[#73758A] mt-1">
              Search 12 official help topics, ask our Help Center AI assistant, or submit a tracked support ticket.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#73758A] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search help articles & FAQs..."
              aria-label="Search FAQs"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E7E7F0] text-sm text-[#24243A]"
            />
          </div>
        </div>

        {/* AI Help Box */}
        <section className="rounded-2xl border border-[#E7E7F0] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#6254E8]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#24243A]">
              Ask the Help Center AI Assistant
            </h2>
          </div>
          <form onSubmit={handleAiHelp} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="e.g. How do COD eligibility rules work? Or how do I link my courier tracking number?"
              className="flex-1 rounded-xl border border-[#E7E7F0] px-3.5 py-2.5 text-sm text-[#24243A]"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer shrink-0"
            >
              {aiLoading ? 'Checking Docs...' : 'Ask Help AI'}
            </button>
          </form>
          {aiAnswer && (
            <div className="rounded-xl bg-[#E9E2FF]/45 border border-[#D8D3EE] p-4 text-sm text-[#25243A] whitespace-pre-wrap leading-relaxed">
              {aiAnswer}
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Searchable 12-Section FAQs */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveSection('All')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  activeSection === 'All'
                    ? 'bg-[#25243A] text-white'
                    : 'bg-white border border-[#E4E2F0] text-[#484760]'
                }`}
              >
                All Topics
              </button>
              {sections.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setActiveSection(sec)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    activeSection === sec
                      ? 'bg-[#4F46E5] text-white'
                      : 'bg-white border border-[#E4E2F0] text-[#484760]'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.id}
                  className="group rounded-xl border border-[#E4E2F0] bg-white p-4"
                >
                  <summary className="list-none flex items-start justify-between gap-3 cursor-pointer">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4F46E5]">
                        {faq.section}
                      </span>
                      <div className="font-semibold text-sm text-[#25243A] mt-0.5">
                        {faq.question}
                      </div>
                    </div>
                    <HelpCircle className="w-4 h-4 text-[#777789] shrink-0 mt-1" aria-hidden="true" />
                  </summary>
                  <p className="text-xs text-[#5F5E75] mt-3 pt-3 border-t border-[#F1EFF9] leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* Contact Support Ticket Form + History */}
          <aside className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleTicketSubmit}
              className="rounded-2xl border border-[#E4E2F0] bg-white p-6 space-y-3.5 shadow-xs"
            >
              <h2 className="font-display text-xl font-semibold text-[#25243A]">
                Submit a Support Ticket
              </h2>
              <p className="text-xs text-[#5F5E75]">
                Every ticket generates a unique reference number and routes directly to our Admin Support Queue.
              </p>

              {createdTicket && (
                <div className="rounded-lg bg-[#DDF5EA] border border-emerald-300 p-3 text-xs text-emerald-950">
                  Ticket <strong className="font-mono-num">{createdTicket.ticketNumber}</strong> created. Status: <strong>{createdTicket.status}</strong>.
                </div>
              )}

              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-xs"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-xs"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-xs bg-white"
              >
                {ISSUE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Optional Order ID (e.g. ord_1234ABCD)"
                className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-xs font-mono-num"
              />
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject (at least 4 characters)"
                className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-xs"
              />
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your question or issue in detail (at least 10 characters)..."
                className="w-full rounded-lg border border-[#D8D3EE] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-medium hover:bg-[#4338CA] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Submitting Ticket...' : 'Submit Support Request'}
              </button>
            </form>

            {myTickets.length > 0 && (
              <div className="rounded-2xl border border-[#E4E2F0] bg-white p-5 space-y-3">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#5F5E75]">
                  Your Recent Tickets ({myTickets.length})
                </h3>
                {myTickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-lg border border-[#EFEFF8] bg-[#FAF9FE] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num font-semibold text-[#4F46E5]">
                        {t.ticketNumber}
                      </span>
                      <span className="capitalize px-2 py-0.5 rounded bg-[#E9E2FF] text-[#25243A] font-medium">
                        {t.status}
                      </span>
                    </div>
                    <div className="font-semibold text-[#25243A]">{t.subject}</div>
                    {t.adminResponse && (
                      <div className="text-emerald-800 bg-[#DDF5EA]/70 rounded p-2 mt-1">
                        <strong>Support Reply:</strong> {t.adminResponse}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
