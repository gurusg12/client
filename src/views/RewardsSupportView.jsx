import React, { useEffect, useState } from 'react';
import { Award, Bell, Check, Copy, LifeBuoy, Users } from 'lucide-react';
import { apiRequest, formatDateTime, formatINR } from '../lib/api.js';

const TIERS = [
  { name: 'Bronze', min: 0, mult: '1.0x' },
  { name: 'Silver', min: 500, mult: '1.1x' },
  { name: 'Gold', min: 2000, mult: '1.25x' },
  { name: 'Emerald', min: 5000, mult: '1.5x' },
];

export function RewardsSupportView({ token, user, onOpenAuth, onNotificationsRead }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Order Support');
  const [message, setMessage] = useState('');
  const [ticketFeedback, setTicketFeedback] = useState('');

  async function loadSummary() {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiRequest('/rewards/summary', { token });
      setData(res);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSummary();
  }, [token]);

  async function markAllRead() {
    await apiRequest('/rewards/notifications/read', { method: 'POST', token, body: {} });
    onNotificationsRead();
    loadSummary();
  }

  async function submitTicket(e) {
    e.preventDefault();
    setTicketFeedback('');
    try {
      await apiRequest('/rewards/tickets', {
        method: 'POST',
        token,
        body: { subject, category, message },
      });
      setSubject('');
      setMessage('');
      setTicketFeedback('Support ticket submitted. Our team will respond shortly.');
      loadSummary();
    } catch (err) {
      setTicketFeedback(err.message);
    }
  }

  if (!user || !token) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl mx-auto p-10 rounded-2xl emerald-surface text-center space-y-5">
          <Award className="w-10 h-10 text-[#00E995] mx-auto" />
          <h1 className="font-display text-3xl font-bold text-[#F2FFF7]">BGLCart Emerald Rewards & Support</h1>
          <p className="text-sm text-[#9CB7A8] leading-relaxed">
            Sign in to view your Bronze, Silver, Gold, or Emerald loyalty tier, points transaction ledger, referral bonuses, notifications, and support tickets.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-6 py-3 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-sm font-bold"
          >
            Sign In to View Rewards
          </button>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 text-sm text-[#9CB7A8]">Loading rewards ledger...</div>;
  }

  const tier = data?.tier || { tier: 'Bronze', nextTier: 'Silver', nextThreshold: 500, multiplier: 1 };
  const cfg = data?.config || {};

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#F2FFF7]">BGLCart Rewards, Notifications & Support</h1>
          <p className="text-sm text-[#9CB7A8] mt-1">
            Earn points on eligible purchases, verified reviews, and referrals. Redeem directly at checkout.
          </p>
        </div>
      </div>

      {/* Loyalty Tier & Referral Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl emerald-surface space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#9CB7A8]">Current Loyalty Tier</p>
              <h2 className="font-display text-2xl font-bold text-[#00E995] mt-0.5">
                {tier.tier} Member · {tier.multiplier}x Points
              </h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#9CB7A8]">Redeemable Balance</p>
              <p className="font-mono text-3xl font-bold text-[#F2FFF7] tabular-nums">
                {(data?.loyaltyPoints ?? 0).toLocaleString('en-IN')} pts
              </p>
              <p className="text-[11px] text-[#9CB7A8] tabular-nums">
                Worth {formatINR((data?.loyaltyPoints ?? 0) * (cfg.point_value_inr || 1))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {TIERS.map((t) => {
              const active = tier.tier === t.name;
              return (
                <div
                  key={t.name}
                  className={`p-3 rounded-xl border text-xs ${
                    active
                      ? 'bg-[#087B4C]/40 border-[#00E995] text-[#F2FFF7]'
                      : 'bg-[#06130D] border-[rgba(0,233,149,0.12)] text-[#9CB7A8]'
                  }`}
                >
                  <p className="font-semibold">{t.name}</p>
                  <p className="font-mono text-[11px] mt-1 tabular-nums">{t.min}+ pts · {t.mult}</p>
                </div>
              );
            })}
          </div>

          <div className="text-xs text-[#9CB7A8] flex flex-wrap gap-x-5 gap-y-1">
            <span>Earn: {cfg.points_per_100 || 2} pts / ₹100</span>
            <span>·</span>
            <span>Verified Review Bonus: +{cfg.review_bonus_points || 50} pts</span>
            <span>·</span>
            <span>Min Redemption: {cfg.min_redemption_points || 100} pts (up to {cfg.max_redemption_percent || 25}% of order)</span>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#00E995]">
              <Users className="w-4 h-4" />
              <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Referral Program</h2>
            </div>
            <p className="text-xs text-[#9CB7A8] leading-relaxed">
              Share your code with friends. You earn <strong className="text-[#F2FFF7]">{cfg.referral_bonus_points || 250} pts</strong> and your friend receives a welcome bonus upon registration. Self-referrals and flagged accounts are blocked automatically.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] flex items-center justify-between gap-3">
            <span className="font-mono text-sm font-bold text-[#00E995]">{data?.referralCode}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(data?.referralCode || '');
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10291D] text-xs text-[#F2FFF7] hover:text-[#00E995]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>

          <p className="text-xs text-[#9CB7A8] tabular-nums">
            Successful referrals credited: <strong className="text-[#F2FFF7]">{data?.referrals?.length || 0}</strong>
          </p>
        </div>
      </div>

      {/* Rewards Ledger + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#F2FFF7]">Rewards Ledger</h2>
          <div className="rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] overflow-hidden">
            {(!data?.ledger || data.ledger.length === 0) ? (
              <p className="p-6 text-xs text-[#9CB7A8]">No points transactions yet.</p>
            ) : (
              <div className="divide-y divide-[rgba(0,233,149,0.08)] max-h-[360px] overflow-y-auto">
                {data.ledger.map((row) => (
                  <div key={row.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="font-medium text-[#F2FFF7]">{row.description}</p>
                      <p className="text-[11px] text-[#9CB7A8] mt-0.5">
                        {row.type} · {formatDateTime(row.created_at)}
                      </p>
                    </div>
                    <span
                      className={`font-mono font-bold tabular-nums shrink-0 ${
                        row.points_delta >= 0 ? 'text-[#00E995]' : 'text-amber-300'
                      }`}
                    >
                      {row.points_delta >= 0 ? `+${row.points_delta}` : row.points_delta} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#00E995]" />
              <h2 className="font-display text-xl font-bold text-[#F2FFF7]">Notifications</h2>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              className="text-xs text-[#00E995] hover:underline"
            >
              Mark all read
            </button>
          </div>

          <div className="rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] overflow-hidden">
            {(!data?.notifications || data.notifications.length === 0) ? (
              <p className="p-6 text-xs text-[#9CB7A8]">No notifications right now.</p>
            ) : (
              <div className="divide-y divide-[rgba(0,233,149,0.08)] max-h-[360px] overflow-y-auto">
                {data.notifications.map((n) => (
                  <div key={n.id} className={`p-4 space-y-1 ${n.is_read ? 'opacity-70' : 'bg-[#10291D]/40'}`}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#F2FFF7]">{n.title}</span>
                      <span className="font-mono text-[11px] text-[#9CB7A8] tabular-nums">{formatDateTime(n.created_at)}</span>
                    </div>
                    <p className="text-xs text-[#9CB7A8]">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Support Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[rgba(0,233,149,0.12)]">
        <form onSubmit={submitTicket} className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-4">
          <div className="flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-[#00E995]" />
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Create Support Ticket</h2>
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]"
          >
            <option value="Order Support">Order Support</option>
            <option value="Return & Replacement">Return & Replacement</option>
            <option value="Billing & Invoice">Billing & Invoice</option>
            <option value="Rewards & Referral">Rewards & Referral</option>
          </select>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ticket subject"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]"
          />
          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your issue or order number..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]"
          />
          {ticketFeedback && <p className="text-xs text-[#00E995]">{ticketFeedback}</p>}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-bold"
          >
            Submit Ticket
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Your Support History</h2>
          {(!data?.tickets || data.tickets.length === 0) ? (
            <p className="text-xs text-[#9CB7A8]">No support tickets opened.</p>
          ) : (
            <div className="space-y-3">
              {data.tickets.map((t) => (
                <div key={t.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F2FFF7]">{t.subject}</span>
                    <span className="font-mono text-[#00E995] capitalize">{t.status.replace('_', ' ')}</span>
                  </div>
                  <p className="text-xs text-[#9CB7A8]">{t.message}</p>
                  {t.admin_reply && (
                    <div className="pt-2 border-t border-[rgba(0,233,149,0.08)] text-xs text-[#F2FFF7]">
                      <span className="text-[#00C878] font-semibold">BGLCart Support: </span>
                      {t.admin_reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
