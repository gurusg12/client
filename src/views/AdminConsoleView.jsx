import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle, DollarSign, Settings, ShieldCheck, Store } from 'lucide-react';
import { apiRequest, formatDateTime, formatINR } from '../lib/api.js';

export function AdminConsoleView({ token, user, onAuthSuccess }) {
  const [adminStatus, setAdminStatus] = useState(null);
  const [claimName, setClaimName] = useState('BGLCart Super Admin');
  const [claimEmail, setClaimEmail] = useState('');
  const [claimPassword, setClaimPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [overview, setOverview] = useState(null);
  const [tab, setTab] = useState('revenue');
  const [feedback, setFeedback] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponVal, setCouponVal] = useState('15');
  const [couponDesc, setCouponDesc] = useState('');
  const [configDraft, setConfigDraft] = useState(null);
  const [ticketReplies, setTicketReplies] = useState({});

  async function checkBootstrap() {
    const st = await apiRequest('/auth/admin-status');
    setAdminStatus(st);
  }

  async function loadOverview() {
    if (!token || user?.role !== 'admin') return;
    try {
      const res = await apiRequest('/admin/overview', { token });
      setOverview(res);
      setConfigDraft(res.rewardsConfig);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  useEffect(() => {
    checkBootstrap();
  }, []);

  useEffect(() => {
    loadOverview();
  }, [token, user]);

  async function handleBootstrapOrLogin(e) {
    e.preventDefault();
    setAuthError('');
    try {
      if (adminStatus && !adminStatus.hasAdmin && !adminStatus.envPasscodeConfigured) {
        const res = await apiRequest('/auth/claim-admin', {
          method: 'POST',
          body: { name: claimName, email: claimEmail, password: claimPassword },
        });
        if (!res?.token || !res?.user) {
          throw new Error('Admin bootstrap response was incomplete. Check VITE_API_URL.');
        }
        onAuthSuccess(res.token, res.user);
      } else {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email: claimEmail, password: claimPassword },
        });
        if (!res?.token || !res?.user) {
          throw new Error('Admin login response was incomplete. Check VITE_API_URL.');
        }
        if (res.user.role !== 'admin') {
          throw new Error('This account does not hold Super Admin privileges.');
        }
        onAuthSuccess(res.token, res.user);
      }
      checkBootstrap();
    } catch (err) {
      setAuthError(err.message);
    }
  }

  if (!user || user.role !== 'admin') {
    const needsFirstRunClaim = adminStatus && !adminStatus.hasAdmin && !adminStatus.envPasscodeConfigured;
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-md mx-auto p-8 rounded-2xl emerald-surface space-y-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#00E995]" />
            <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">
              {needsFirstRunClaim ? 'Claim Super Admin Access' : 'Super Admin Console'}
            </h1>
          </div>
          <p className="text-xs text-[#9CB7A8] leading-relaxed">
            {needsFirstRunClaim
              ? 'First-run setup: create the primary BGLCart Super Admin credentials. Once claimed, this setup route locks automatically.'
              : 'Sign in with Super Admin credentials to govern storefronts, commissions, payouts, rewards, AI configuration, and reconciliation.'}
          </p>

          <form onSubmit={handleBootstrapOrLogin} className="space-y-3.5">
            {needsFirstRunClaim && (
              <input
                type="text"
                required
                value={claimName}
                onChange={(e) => setClaimName(e.target.value)}
                placeholder="Admin Display Name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.2)] text-sm text-[#F2FFF7]"
              />
            )}
            <input
              type="email"
              required
              value={claimEmail}
              onChange={(e) => setClaimEmail(e.target.value)}
              placeholder="admin@bglcart.shop"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.2)] text-sm text-[#F2FFF7]"
            />
            <input
              type="password"
              required
              minLength={8}
              value={claimPassword}
              onChange={(e) => setClaimPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.2)] text-sm text-[#F2FFF7]"
            />
            {authError && (
              <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs text-red-200">{authError}</div>
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-sm font-bold"
            >
              {needsFirstRunClaim ? 'Claim & Enter Super Admin Console' : 'Sign In to Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!overview) {
    return <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 text-sm text-[#9CB7A8]">Loading Super Admin governance console...</div>;
  }

  const { revenue, stores, products, payouts, coupons, users, tickets, ledger, auditLogs } = overview;

  async function updateStore(storeId, payload) {
    await apiRequest(`/admin/stores/${storeId}`, { method: 'PUT', token, body: payload });
    setFeedback('Storefront governance updated.');
    loadOverview();
  }

  async function updateProduct(productId, payload) {
    await apiRequest(`/admin/products/${productId}`, { method: 'PUT', token, body: payload });
    setFeedback('Product approval / promotion status updated.');
    loadOverview();
  }

  async function processPayout(payoutId, status) {
    await apiRequest(`/admin/payouts/${payoutId}`, { method: 'PUT', token, body: { status } });
    setFeedback(`Payout marked as ${status}.`);
    loadOverview();
  }

  async function saveConfig(e) {
    e.preventDefault();
    await apiRequest('/admin/config', { method: 'PUT', token, body: configDraft });
    setFeedback('Rewards, referral, and AI assistant rules saved.');
    loadOverview();
  }

  async function createCoupon(e) {
    e.preventDefault();
    await apiRequest('/admin/coupons', {
      method: 'POST',
      token,
      body: {
        code: couponCode,
        description: couponDesc,
        discountType: 'percent',
        discountValue: Number(couponVal),
        minOrderAmount: 2500,
        fundedBy: 'platform',
      },
    });
    setCouponCode('');
    setCouponDesc('');
    setFeedback('Platform coupon created.');
    loadOverview();
  }

  async function toggleUserFlag(u) {
    await apiRequest(`/admin/users/${u.id}/flag`, {
      method: 'PUT',
      token,
      body: { isFlagged: !u.is_flagged, reason: u.is_flagged ? '' : 'Flagged by Super Admin fraud monitor' },
    });
    setFeedback(`Account flag updated for ${u.email}.`);
    loadOverview();
  }

  async function replyTicket(ticketId) {
    await apiRequest(`/admin/tickets/${ticketId}`, {
      method: 'PUT',
      token,
      body: { status: 'resolved', adminReply: ticketReplies[ticketId] || 'Resolved by BGLCart Admin.' },
    });
    setFeedback('Support ticket resolved.');
    loadOverview();
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[rgba(0,233,149,0.14)]">
        <div>
          <p className="text-xs text-[#00E995]">BGLCart Super Admin Control Plane</p>
          <h1 className="font-display text-3xl font-bold text-[#F2FFF7] mt-1">Platform Governance & Reconciliation</h1>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] w-fit">
        {[
          { key: 'revenue', label: 'Revenue & Ledger', icon: DollarSign },
          { key: 'stores', label: `Sellers & Payouts (${stores.length})`, icon: Store },
          { key: 'products', label: `Products & Flash Sales (${products.length})`, icon: CheckCircle },
          { key: 'config', label: 'Rewards, Coupons & AI', icon: Settings },
          { key: 'fraud', label: 'Fraud & Support', icon: AlertTriangle },
          { key: 'audit', label: 'Audit Logs', icon: Activity },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap ${
              tab === t.key ? 'bg-[#087B4C] text-[#F2FFF7]' : 'text-[#9CB7A8] hover:text-[#F2FFF7]'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-[#10291D] border border-[#00C878]/40 text-xs text-[#00E995]">{feedback}</div>
      )}

      {tab === 'revenue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Customer Payments Collected', val: formatINR(revenue.customer_payments) },
              { label: 'Platform Commission Earned', val: formatINR(revenue.platform_commission), accent: true },
              { label: 'Seller Net Accrued', val: formatINR(revenue.seller_net_accrued) },
              { label: 'Seller Payouts Settled', val: formatINR(revenue.payouts_settled) },
              { label: 'Gross Order Value', val: formatINR(revenue.gross_order_value) },
              { label: 'Platform-Funded Discounts', val: formatINR(revenue.platform_discounts) },
              { label: 'Seller-Funded Discounts', val: formatINR(revenue.seller_discounts) },
              { label: 'Refunds Logged', val: formatINR(revenue.refunds) },
            ].map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)]">
                <p className="text-xs text-[#9CB7A8]">{m.label}</p>
                <p className={`font-mono text-xl font-bold tabular-nums mt-1 ${m.accent ? 'text-[#00E995]' : 'text-[#F2FFF7]'}`}>
                  {m.val}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[rgba(0,233,149,0.12)] text-[#9CB7A8]">
                <tr>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Store</th>
                  <th className="p-3.5">Description</th>
                  <th className="p-3.5 text-right">Amount</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(0,233,149,0.08)]">
                {ledger.map((row) => (
                  <tr key={row.id}>
                    <td className="p-3.5 font-mono text-[#00E995]">{row.entry_type}</td>
                    <td className="p-3.5 text-[#9CB7A8]">{row.store_name || 'Platform'}</td>
                    <td className="p-3.5 text-[#F2FFF7]">{row.description}</td>
                    <td className="p-3.5 text-right font-mono tabular-nums">
                      {row.direction === 'debit' ? '-' : '+'}{formatINR(row.amount)}
                    </td>
                    <td className="p-3.5 capitalize text-[#00C878]">{row.reconciliation_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'stores' && (
        <div className="space-y-8">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Seller Verification & Commission Management</h2>
            <div className="space-y-3">
              {stores.map((s) => (
                <div key={s.id} className="p-5 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#F2FFF7]">{s.name} · <span className="font-mono text-[#9CB7A8]">/store/{s.slug}</span></p>
                    <p className="text-[#9CB7A8]">
                      Owner: {s.owner_name} ({s.owner_email}) · Gross: {formatINR(s.gross_sales)} · Commission: {(s.commission_rate * 100).toFixed(1)}% · Status: <strong className="text-[#00E995] capitalize">{s.status}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => updateStore(s.id, { status: 'approved', isVerified: true })} className="px-3 py-1.5 rounded-lg bg-[#00C878] text-[#06130D] font-semibold">
                      Approve & Verify
                    </button>
                    <button type="button" onClick={() => updateStore(s.id, { status: 'suspended' })} className="px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-500/30 text-red-200">
                      Suspend
                    </button>
                    <button type="button" onClick={() => updateStore(s.id, { commissionRate: Math.round((s.commission_rate === 0.08 ? 0.10 : 0.08) * 100) / 100 })} className="px-3 py-1.5 rounded-lg bg-[#10291D] text-[#F2FFF7]">
                      Toggle Fee (8%/10%)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Seller Payout Requests</h2>
            <div className="space-y-2.5">
              {payouts.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-[#F2FFF7]">{p.store_name} · <span className="font-mono text-[#00E995]">{p.reference_code}</span></p>
                    <p className="text-[#9CB7A8] capitalize">Status: {p.status} · Requested {formatDateTime(p.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-bold text-[#F2FFF7] tabular-nums">{formatINR(p.amount)}</span>
                    {p.status === 'requested' && (
                      <>
                        <button type="button" onClick={() => processPayout(p.id, 'paid')} className="px-3 py-1.5 rounded-lg bg-[#00C878] text-[#06130D] font-semibold">
                          Mark Paid
                        </button>
                        <button type="button" onClick={() => processPayout(p.id, 'rejected')} className="px-3 py-1.5 rounded-lg bg-red-950/60 text-red-200">
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[rgba(0,233,149,0.12)] text-[#9CB7A8]">
              <tr>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Store</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Approval</th>
                <th className="p-3.5">Flash Sale</th>
                <th className="p-3.5 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(0,233,149,0.08)]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5 font-semibold text-[#F2FFF7]">{p.name}</td>
                  <td className="p-3.5 text-[#9CB7A8]">{p.store_name}</td>
                  <td className="p-3.5 font-mono tabular-nums">{formatINR(p.price)} ({p.discount_percent}% off)</td>
                  <td className="p-3.5 capitalize text-[#00E995]">{p.approval_status}</td>
                  <td className="p-3.5">{p.is_flash_sale ? 'Active' : 'Standard'}</td>
                  <td className="p-3.5 text-right space-x-2">
                    <button type="button" onClick={() => updateProduct(p.id, { approvalStatus: 'approved' })} className="px-2.5 py-1 rounded bg-[#10291D] text-[#00E995]">
                      Approve
                    </button>
                    <button type="button" onClick={() => updateProduct(p.id, { isFlashSale: !p.is_flash_sale })} className="px-2.5 py-1 rounded bg-[#10291D] text-[#F2FFF7]">
                      Toggle Flash
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'config' && configDraft && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={saveConfig} className="p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] space-y-4 text-xs">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Rewards, Referral & AI Assistant Rules</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[#9CB7A8] block mb-1">Points per ₹100</label>
                <input type="number" value={configDraft.points_per_100} onChange={(e) => setConfigDraft({ ...configDraft, points_per_100: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]" />
              </div>
              <div>
                <label className="text-[#9CB7A8] block mb-1">Referral Bonus (pts)</label>
                <input type="number" value={configDraft.referral_bonus_points} onChange={(e) => setConfigDraft({ ...configDraft, referral_bonus_points: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]" />
              </div>
              <div>
                <label className="text-[#9CB7A8] block mb-1">Min Redemption (pts)</label>
                <input type="number" value={configDraft.min_redemption_points} onChange={(e) => setConfigDraft({ ...configDraft, min_redemption_points: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]" />
              </div>
              <div>
                <label className="text-[#9CB7A8] block mb-1">Max Redemption (%)</label>
                <input type="number" value={configDraft.max_redemption_percent} onChange={(e) => setConfigDraft({ ...configDraft, max_redemption_percent: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]" />
              </div>
            </div>
            <label className="flex items-center gap-2 text-[#F2FFF7]">
              <input type="checkbox" checked={Boolean(configDraft.ai_enabled)} onChange={(e) => setConfigDraft({ ...configDraft, ai_enabled: e.target.checked ? 1 : 0 })} />
              <span>Enable BGLCart Gemini AI Shopping Assistant</span>
            </label>
            <textarea rows={2} value={configDraft.ai_system_note} onChange={(e) => setConfigDraft({ ...configDraft, ai_system_note: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#00C878] text-[#06130D] font-bold">
              Save Platform Configuration
            </button>
          </form>

          <div className="space-y-4">
            <form onSubmit={createCoupon} className="p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] space-y-3 text-xs">
              <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Create Platform Coupon</h2>
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="CODE (e.g. EMERALD15)" value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} className="px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7] uppercase" />
                <input required type="number" placeholder="Discount %" value={couponVal} onChange={(e) => setCouponVal(e.target.value)} className="px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]" />
              </div>
              <input required placeholder="Offer description" value={couponDesc} onChange={(e) => setCouponDesc(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#00C878] text-[#06130D] font-bold">Launch Coupon</button>
            </form>

            <div className="p-5 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-2 text-xs">
              <h3 className="font-display text-sm font-bold text-[#F2FFF7]">Active Coupons</h3>
              {coupons.map((c) => (
                <div key={c.id} className="flex justify-between py-1.5 border-b border-[rgba(0,233,149,0.08)] last:border-0">
                  <span className="font-mono text-[#00E995]">{c.code} ({c.funded_by})</span>
                  <span className="text-[#9CB7A8]">{c.used_count}/{c.max_uses} used</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'fraud' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Customer Fraud & Referral Monitoring</h2>
            {users.map((u) => (
              <div key={u.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-[#F2FFF7]">{u.name} · <span className="text-[#9CB7A8]">{u.email}</span></p>
                  <p className="text-[#9CB7A8] capitalize">Role: {u.role} · Points: {u.loyalty_points}</p>
                </div>
                {u.role !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => toggleUserFlag(u)}
                    className={`px-3 py-1.5 rounded-lg font-medium ${
                      u.is_flagged ? 'bg-red-950 text-red-200 border border-red-500/40' : 'bg-[#10291D] text-[#9CB7A8]'
                    }`}
                  >
                    {u.is_flagged ? 'Flagged (Unflag)' : 'Flag Account'}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Support Ticket Queue</h2>
            {tickets.map((t) => (
              <div key={t.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#F2FFF7]">{t.subject} ({t.user_name})</span>
                  <span className="font-mono text-[#00E995]">{t.status}</span>
                </div>
                <p className="text-[#9CB7A8]">{t.message}</p>
                {t.status !== 'resolved' && (
                  <div className="flex gap-2">
                    <input
                      value={ticketReplies[t.id] || ''}
                      onChange={(e) => setTicketReplies({ ...ticketReplies, [t.id]: e.target.value })}
                      placeholder="Write admin resolution..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]"
                    />
                    <button type="button" onClick={() => replyTicket(t.id)} className="px-3 py-1.5 rounded-lg bg-[#00C878] text-[#06130D] font-bold">
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[rgba(0,233,149,0.12)] text-[#9CB7A8]">
              <tr>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Actor</th>
                <th className="p-3.5">Target</th>
                <th className="p-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(0,233,149,0.08)]">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="p-3.5 font-mono text-[#00E995]">{log.action}</td>
                  <td className="p-3.5 text-[#F2FFF7]">{log.actor_email} ({log.actor_role})</td>
                  <td className="p-3.5 text-[#9CB7A8]">{log.target_type} #{log.target_id}</td>
                  <td className="p-3.5 font-mono text-[#9CB7A8]">{formatDateTime(log.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
