import React, { useEffect, useState } from 'react';
import { BarChart3, Box, MessageSquare, Plus, Store, Truck, Wallet } from 'lucide-react';
import { apiRequest, formatDateTime, formatINR } from '../lib/api.js';

export function SellerDashboardView({ token, user, onOpenAuth, onSelectStore }) {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);
  const [tab, setTab] = useState('analytics');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  // New Product Form
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('');
  const [pCategory, setPCategory] = useState('Smartphones');
  const [pPrice, setPPrice] = useState('');
  const [pDiscount, setPDiscount] = useState('0');
  const [pStock, setPStock] = useState('10');
  const [pDesc, setPDesc] = useState('');

  // Storefront editor
  const [sName, setSName] = useState('');
  const [sDesc, setSDesc] = useState('');
  const [sTheme, setSTheme] = useState('emerald-obsidian');
  const [sLocation, setSLocation] = useState('');
  const [sPhone, setSPhone] = useState('');

  // Payout form
  const [payoutAmt, setPayoutAmt] = useState('');

  // Q&A replies
  const [qaDrafts, setQaDrafts] = useState({});

  async function loadWorkspace(rangeDays = days) {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiRequest(`/stores/seller/workspace?days=${rangeDays}`, { token });
      setData(res);
      setSName(res.store.name);
      setSDesc(res.store.description);
      setSTheme(res.store.banner_theme);
      setSLocation(res.store.location || '');
      setSPhone(res.store.contact_phone || '');
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWorkspace(days);
  }, [token, days]);

  if (!user || !token || (user.role !== 'seller' && user.role !== 'admin')) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-xl mx-auto p-10 rounded-2xl emerald-surface text-center space-y-4">
          <Store className="w-10 h-10 text-[#00E995] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">BGLCart Seller Intelligence Hub</h1>
          <p className="text-sm text-[#9CB7A8]">
            Sign in with a Seller account (try the Seller Demo in Sign In) to access analytics, order fulfillment, storefront customization, and payout ledgers.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-6 py-3 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-sm font-bold"
          >
            Sign In as Seller
          </button>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 text-sm text-[#9CB7A8]">Loading seller intelligence...</div>;
  }

  if (!data) {
    return <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 text-sm text-red-300">{feedback || 'Storefront unavailable.'}</div>;
  }

  const { store, analytics, products, orderItems, pendingQa, payouts, ledger, stages } = data;
  const maxChartVal = Math.max(1, ...analytics.dailySales.map((d) => d.gross));

  async function advanceOrder(itemId, nextStatus) {
    setFeedback('');
    try {
      await apiRequest(`/stores/seller/order-items/${itemId}/advance`, {
        method: 'POST',
        token,
        body: { status: nextStatus },
      });
      setFeedback(`Order item advanced to "${nextStatus}" and customer notified.`);
      loadWorkspace(days);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function createProduct(e) {
    e.preventDefault();
    setFeedback('');
    try {
      await apiRequest('/stores/seller/products', {
        method: 'POST',
        token,
        body: {
          name: pName,
          brand: pBrand,
          category: pCategory,
          price: Number(pPrice),
          discountPercent: Number(pDiscount),
          stock: Number(pStock),
          description: pDesc,
        },
      });
      setPName('');
      setPBrand('');
      setPPrice('');
      setPDesc('');
      setFeedback('Product added to storefront catalog.');
      loadWorkspace(days);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function updateProductQuick(productId, patch) {
    try {
      await apiRequest(`/stores/seller/products/${productId}`, {
        method: 'PUT',
        token,
        body: patch,
      });
      setFeedback('Product pricing/stock updated.');
      loadWorkspace(days);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function saveStorefront(e) {
    e.preventDefault();
    try {
      await apiRequest('/stores/seller/storefront', {
        method: 'PUT',
        token,
        body: {
          name: sName,
          description: sDesc,
          bannerTheme: sTheme,
          location: sLocation,
          contactPhone: sPhone,
          featuredProductIds: store.featured_product_ids,
        },
      });
      setFeedback('Storefront profile updated.');
      loadWorkspace(days);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function requestPayout(e) {
    e.preventDefault();
    try {
      const res = await apiRequest('/stores/seller/payouts', {
        method: 'POST',
        token,
        body: { amount: Number(payoutAmt) },
      });
      setPayoutAmt('');
      setFeedback(`Payout request submitted (${res.referenceCode}).`);
      loadWorkspace(days);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function answerQa(qaId) {
    try {
      await apiRequest(`/stores/seller/qa/${qaId}/answer`, {
        method: 'POST',
        token,
        body: { answer: qaDrafts[qaId] },
      });
      setFeedback('Answer published to product page.');
      loadWorkspace(days);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[rgba(0,233,149,0.14)]">
        <div>
          <p className="text-xs text-[#00E995]">
            Seller Workspace · Status: {store.status} {store.is_verified ? '· Verified' : '· Pending Verification'}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#F2FFF7] mt-1">{store.name}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectStore(store.slug)}
            className="px-3.5 py-2 rounded-xl bg-[#10291D] border border-[rgba(0,233,149,0.2)] text-xs font-medium text-[#F2FFF7] hover:border-[#00E995]"
          >
            View Public Storefront
          </button>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Analytics timeframe"
            className="px-3 py-2 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.2)] text-xs text-[#F2FFF7]"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] w-fit">
        {[
          { key: 'analytics', label: 'Seller Intelligence', icon: BarChart3 },
          { key: 'orders', label: `Fulfillment (${orderItems.length})`, icon: Truck },
          { key: 'products', label: `Catalog (${products.length})`, icon: Box },
          { key: 'storefront', label: 'Storefront & Q&A', icon: MessageSquare },
          { key: 'payouts', label: 'Ledger & Payouts', icon: Wallet },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              tab === t.key ? 'bg-[#087B4C] text-[#F2FFF7]' : 'text-[#9CB7A8] hover:text-[#F2FFF7]'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-[#10291D] border border-[#00C878]/40 text-xs text-[#00E995]">
          {feedback}
        </div>
      )}

      {tab === 'analytics' && (
        <div className="space-y-8">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { label: 'Gross Sales', val: formatINR(analytics.grossSales) },
              { label: 'Net Earnings', val: formatINR(analytics.netEarnings), highlight: true },
              { label: 'Platform Commission', val: formatINR(analytics.platformCommission) },
              { label: 'Total Orders', val: analytics.totalOrders },
              { label: 'Avg Order Value', val: formatINR(analytics.avgOrderValue) },
              { label: 'Cancellation Rate', val: `${analytics.cancellationRate}%` },
            ].map((kpi) => (
              <div key={kpi.label} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)]">
                <p className="text-xs text-[#9CB7A8]">{kpi.label}</p>
                <p className={`font-mono text-xl font-bold tabular-nums mt-1.5 ${kpi.highlight ? 'text-[#00E995]' : 'text-[#F2FFF7]'}`}>
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Revenue Chart */}
          <div className="p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Daily Gross vs Net Revenue ({days}d)</h2>
              <span className="text-xs text-[#9CB7A8] font-mono">Commission Rate: {(store.commission_rate * 100).toFixed(1)}%</span>
            </div>
            {analytics.dailySales.length === 0 ? (
              <p className="text-xs text-[#9CB7A8]">No order activity recorded in this timeframe.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 pt-2 items-end h-44">
                {analytics.dailySales.map((d) => {
                  const pct = Math.max(10, Math.round((d.gross / maxChartVal) * 100));
                  const netPct = Math.max(6, Math.round((d.net / maxChartVal) * 100));
                  return (
                    <div key={d.day} className="h-full flex flex-col justify-end gap-1.5">
                      <div className="flex-1 flex items-end gap-1">
                        <div
                          title={`Gross: ${formatINR(d.gross)}`}
                          style={{ height: `${pct}%` }}
                          className="flex-1 rounded-t-md bg-[#376C52]"
                        />
                        <div
                          title={`Net: ${formatINR(d.net)}`}
                          style={{ height: `${netPct}%` }}
                          className="flex-1 rounded-t-md bg-[#00C878]"
                        />
                      </div>
                      <span className="font-mono text-[10px] text-[#9CB7A8] truncate">{d.day.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Best Selling, Worst Performing, Low Stock */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-3">
              <h3 className="font-display text-sm font-bold text-[#F2FFF7]">Best-Selling Products</h3>
              <div className="divide-y divide-[rgba(0,233,149,0.08)] text-xs">
                {analytics.bestSelling.map((p) => (
                  <div key={p.id} className="py-2.5 flex justify-between gap-2">
                    <span className="text-[#F2FFF7] truncate">{p.name}</span>
                    <span className="font-mono text-[#00E995] shrink-0 tabular-nums">{p.sales_count} sold</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-3">
              <h3 className="font-display text-sm font-bold text-[#F2FFF7]">Lowest Velocity Products</h3>
              <div className="divide-y divide-[rgba(0,233,149,0.08)] text-xs">
                {analytics.worstPerforming.map((p) => (
                  <div key={p.id} className="py-2.5 flex justify-between gap-2">
                    <span className="text-[#9CB7A8] truncate">{p.name}</span>
                    <span className="font-mono text-[#F2FFF7] shrink-0 tabular-nums">{p.sales_count} sold</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-3">
              <h3 className="font-display text-sm font-bold text-[#F2FFF7]">Low-Stock Alerts (≤ 5)</h3>
              {analytics.lowStock.length === 0 ? (
                <p className="text-xs text-[#9CB7A8]">All products have healthy stock levels.</p>
              ) : (
                <div className="divide-y divide-[rgba(0,233,149,0.08)] text-xs">
                  {analytics.lowStock.map((p) => (
                    <div key={p.id} className="py-2.5 flex justify-between gap-2">
                      <span className="text-[#F2FFF7] truncate">{p.name}</span>
                      <span className="font-mono text-amber-300 shrink-0 tabular-nums">{p.stock} left</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#F2FFF7]">Order Fulfillment & Stage Progression</h2>
          <div className="space-y-3">
            {orderItems.map((item) => {
              const currentIdx = stages.indexOf(item.status);
              const nextStage = currentIdx >= 0 && currentIdx < stages.length - 1 ? stages[currentIdx + 1] : null;
              return (
                <div key={item.id} className="p-5 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="font-mono font-bold text-[#00E995]">{item.order_number}</span>
                      <span className="text-[#9CB7A8]">· {item.customer_name} · Tracking {item.tracking_id}</span>
                    </div>
                    <p className="text-sm font-semibold text-[#F2FFF7]">
                      {item.product_name} × {item.quantity} — <span className="font-mono">{formatINR(item.line_total)}</span>
                    </p>
                    <p className="text-xs text-[#9CB7A8]">Current Stage: <strong className="text-[#F2FFF7]">{item.status}</strong></p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {nextStage && item.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => advanceOrder(item.id, nextStage)}
                        className="px-4 py-2 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-bold whitespace-nowrap"
                      >
                        Advance to {nextStage}
                      </button>
                    )}
                    {item.status === 'Delivered' && (
                      <span className="text-xs font-mono text-[#00C878]">Delivered Complete</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={createProduct} className="lg:col-span-4 p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] space-y-3 h-fit">
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#00E995]" />
              <h2 className="font-display text-base font-bold text-[#F2FFF7]">Add New Product</h2>
            </div>
            <input required placeholder="Product Name" value={pName} onChange={(e) => setPName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Brand" value={pBrand} onChange={(e) => setPBrand(e.target.value)} className="px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
              <select value={pCategory} onChange={(e) => setPCategory(e.target.value)} className="px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]">
                <option value="Smartphones">Smartphones</option>
                <option value="Laptops">Laptops</option>
                <option value="Audio">Audio</option>
                <option value="Wearables">Wearables</option>
                <option value="Cameras">Cameras</option>
                <option value="Smart Home">Smart Home</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input required type="number" placeholder="Price ₹" value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
              <input type="number" placeholder="Disc %" value={pDiscount} onChange={(e) => setPDiscount(e.target.value)} className="px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
              <input required type="number" placeholder="Stock" value={pStock} onChange={(e) => setPStock(e.target.value)} className="px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
            </div>
            <textarea required rows={3} placeholder="Description" value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-bold">
              Publish Product
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Inventory & Price Manager</h2>
            <div className="rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[rgba(0,233,149,0.12)] text-[#9CB7A8]">
                  <tr>
                    <th className="p-3.5">Product</th>
                    <th className="p-3.5">Effective Price</th>
                    <th className="p-3.5">Stock</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(0,233,149,0.08)]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3.5 font-medium text-[#F2FFF7]">{p.name}</td>
                      <td className="p-3.5 font-mono tabular-nums text-[#00E995]">{formatINR(p.effective_price)}</td>
                      <td className="p-3.5 font-mono tabular-nums">{p.stock}</td>
                      <td className="p-3.5 capitalize text-[#9CB7A8]">{p.approval_status}</td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => updateProductQuick(p.id, { stock: p.stock + 5 })}
                          className="px-2.5 py-1 rounded bg-[#10291D] text-[#F2FFF7] hover:text-[#00E995]"
                        >
                          +5 Stock
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProductQuick(p.id, { discountPercent: Math.min(40, (p.discount_percent || 0) + 5) })}
                          className="px-2.5 py-1 rounded bg-[#10291D] text-[#F2FFF7] hover:text-[#00E995]"
                        >
                          +5% Off
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'storefront' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={saveStorefront} className="p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Customize Storefront</h2>
            <input value={sName} onChange={(e) => setSName(e.target.value)} placeholder="Store Name" className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
            <textarea rows={3} value={sDesc} onChange={(e) => setSDesc(e.target.value)} placeholder="Business description" className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
            <div className="grid grid-cols-2 gap-3">
              <input value={sLocation} onChange={(e) => setSLocation(e.target.value)} placeholder="Location" className="px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
              <input value={sPhone} onChange={(e) => setSPhone(e.target.value)} placeholder="Phone" className="px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]" />
            </div>
            <select value={sTheme} onChange={(e) => setSTheme(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]">
              <option value="emerald-obsidian">Emerald Obsidian Theme</option>
              <option value="metallic-slate">Metallic Slate Theme</option>
              <option value="deep-forest">Deep Forest Theme</option>
            </select>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-bold">
              Save Storefront Profile
            </button>
          </form>

          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Customer Q&A Queue</h2>
            {pendingQa.map((q) => (
              <div key={q.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] space-y-2 text-xs">
                <p className="text-[#9CB7A8]">{q.product_name} · Asked by {q.asker_name}</p>
                <p className="font-semibold text-[#F2FFF7]">{q.question}</p>
                {q.answer ? (
                  <p className="text-[#00C878]">Answered: {q.answer}</p>
                ) : (
                  <div className="flex gap-2 pt-1">
                    <input
                      value={qaDrafts[q.id] || ''}
                      onChange={(e) => setQaDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Write official seller answer..."
                      className="flex-1 px-3 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-[#F2FFF7]"
                    />
                    <button
                      type="button"
                      onClick={() => answerQa(q.id)}
                      className="px-3.5 py-2 rounded-lg bg-[#00C878] text-[#06130D] font-semibold"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'payouts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl emerald-surface space-y-3">
              <p className="text-xs text-[#9CB7A8]">Available Withdrawable Net Balance</p>
              <p className="font-mono text-3xl font-bold text-[#00E995] tabular-nums">
                {formatINR(analytics.availablePayoutBalance)}
              </p>
              <p className="text-xs text-[#9CB7A8]">
                Calculated strictly as accrued seller net earnings minus refunds and settled payouts.
              </p>
            </div>

            <form onSubmit={requestPayout} className="p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-3">
              <h3 className="font-display text-base font-bold text-[#F2FFF7]">Request Bank Payout</h3>
              <input
                type="number"
                required
                min={500}
                max={analytics.availablePayoutBalance}
                value={payoutAmt}
                onChange={(e) => setPayoutAmt(e.target.value)}
                placeholder="Amount in INR (min ₹500)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs font-mono text-[#F2FFF7]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-bold"
              >
                Submit Payout Request
              </button>
            </form>

            <div className="p-5 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] space-y-3">
              <h3 className="font-display text-sm font-bold text-[#F2FFF7]">Payout History</h3>
              {payouts.map((po) => (
                <div key={po.id} className="flex items-center justify-between text-xs py-2 border-b border-[rgba(0,233,149,0.08)] last:border-0">
                  <div>
                    <p className="font-mono text-[#F2FFF7]">{po.reference_code}</p>
                    <p className="text-[11px] text-[#9CB7A8] capitalize">{po.status}</p>
                  </div>
                  <span className="font-mono font-bold text-[#00E995] tabular-nums">{formatINR(po.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Seller Financial Ledger</h2>
            <div className="rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[rgba(0,233,149,0.12)] text-[#9CB7A8]">
                  <tr>
                    <th className="p-3.5">Entry</th>
                    <th className="p-3.5">Description</th>
                    <th className="p-3.5 text-right">Amount</th>
                    <th className="p-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(0,233,149,0.08)]">
                  {ledger.map((row) => (
                    <tr key={row.id}>
                      <td className="p-3.5 font-mono text-[#00E995]">{row.entry_type}</td>
                      <td className="p-3.5 text-[#F2FFF7]">{row.description}</td>
                      <td className="p-3.5 text-right font-mono tabular-nums">
                        {row.direction === 'debit' ? '-' : '+'}{formatINR(row.amount)}
                      </td>
                      <td className="p-3.5 font-mono text-[11px] text-[#9CB7A8]">{formatDateTime(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
