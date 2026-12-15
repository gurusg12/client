import React, { useEffect, useState } from 'react';
import { CheckCircle2, Package, RotateCcw, Search, Truck, XCircle } from 'lucide-react';
import { apiRequest, formatDate, formatDateTime, formatINR } from '../lib/api.js';

const TRACKING_STAGES = [
  'Order placed',
  'Seller accepted',
  'Processing',
  'Packed',
  'Shipped',
  'Out for delivery',
  'Delivered',
];

export function OrderTrackingView({ token, user, initialOrderNumber, onOpenAuth }) {
  const [lookupInput, setLookupInput] = useState(initialOrderNumber || 'BGL-2026-8635');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  async function lookupOrder(orderNum) {
    const clean = String(orderNum || lookupInput).trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/orders/track/${encodeURIComponent(clean)}`, { token });
      setTrackedOrder(res.order);
    } catch (err) {
      setError(err.message);
      setTrackedOrder(null);
    } finally {
      setLoading(false);
    }
  }

  async function loadMyOrders() {
    if (!token) {
      setMyOrders([]);
      return;
    }
    try {
      const res = await apiRequest('/orders/my', { token });
      setMyOrders(res.orders || []);
    } catch {
      // silent
    }
  }

  useEffect(() => {
    if (initialOrderNumber) {
      setLookupInput(initialOrderNumber);
      lookupOrder(initialOrderNumber);
    } else {
      lookupOrder('BGL-2026-8635');
    }
  }, [initialOrderNumber]);

  useEffect(() => {
    loadMyOrders();
  }, [token]);

  async function handleCancelItem(itemId) {
    if (!token) return onOpenAuth();
    setActionMsg('');
    try {
      await apiRequest(`/orders/items/${itemId}/cancel`, {
        method: 'POST',
        token,
        body: { reason: 'Cancelled by customer prior to dispatch' },
      });
      setActionMsg('Item cancelled and refund logged in financial ledger.');
      lookupOrder(trackedOrder.order_number);
      loadMyOrders();
    } catch (err) {
      setActionMsg(err.message);
    }
  }

  async function handleReturnItem(itemId, returnType) {
    if (!token) return onOpenAuth();
    setActionMsg('');
    try {
      await apiRequest(`/orders/items/${itemId}/return`, {
        method: 'POST',
        token,
        body: { returnType, reason: `${returnType} requested via BGLCart Order Tracking` },
      });
      setActionMsg(`${returnType} request submitted successfully.`);
      lookupOrder(trackedOrder.order_number);
      loadMyOrders();
    } catch (err) {
      setActionMsg(err.message);
    }
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 space-y-10 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#F2FFF7]">BGLCart Order Tracking</h1>
          <p className="text-sm text-[#9CB7A8] mt-1">
            Verified fulfillment checkpoints recorded directly from seller and carrier milestones.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupOrder(lookupInput);
          }}
          className="flex gap-2 w-full lg:w-[440px]"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9CB7A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter Order ID (e.g. BGL-2026-8635)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.2)] text-sm font-mono text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-bold whitespace-nowrap"
          >
            Track Order
          </button>
        </form>
      </div>

      {/* Quick Order Selector when signed in */}
      {user && myOrders.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#9CB7A8]">Your Recent Orders:</p>
          <div className="flex flex-wrap gap-2">
            {myOrders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => {
                  setLookupInput(ord.order_number);
                  lookupOrder(ord.order_number);
                }}
                className={`px-3.5 py-2 rounded-xl border text-xs font-mono transition-colors ${
                  trackedOrder?.order_number === ord.order_number
                    ? 'bg-[#087B4C] border-[#00E995] text-[#F2FFF7]'
                    : 'bg-[#0B1D14] border-[rgba(0,233,149,0.16)] text-[#9CB7A8] hover:text-[#F2FFF7]'
                }`}
              >
                {ord.order_number} · {formatINR(ord.total_paid)}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && <p className="text-sm text-[#9CB7A8]">Loading tracking checkpoints...</p>}
      {error && (
        <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/30 text-sm text-red-200">{error}</div>
      )}
      {actionMsg && (
        <div className="p-4 rounded-xl bg-[#10291D] border border-[#00C878]/40 text-xs text-[#00E995]">{actionMsg}</div>
      )}

      {trackedOrder && (
        <div className="space-y-6">
          {/* Order Header Summary */}
          <div className="p-6 rounded-2xl emerald-surface grid grid-cols-2 md:grid-cols-5 gap-6">
            <div>
              <p className="text-xs text-[#9CB7A8]">Order Number</p>
              <p className="font-mono text-base font-bold text-[#00E995] mt-1">{trackedOrder.order_number}</p>
            </div>
            <div>
              <p className="text-xs text-[#9CB7A8]">Order Date</p>
              <p className="text-sm font-semibold text-[#F2FFF7] mt-1">{formatDate(trackedOrder.created_at)}</p>
            </div>
            <div>
              <p className="text-xs text-[#9CB7A8]">Destination</p>
              <p className="text-sm font-semibold text-[#F2FFF7] mt-1">{trackedOrder.destinationCity}</p>
            </div>
            <div>
              <p className="text-xs text-[#9CB7A8]">Total Paid</p>
              <p className="font-mono text-base font-bold text-[#F2FFF7] tabular-nums mt-1">
                {formatINR(trackedOrder.total_paid)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9CB7A8]">Payment Status</p>
              <p className="text-sm font-semibold text-[#00C878] capitalize mt-1">{trackedOrder.payment_status}</p>
            </div>
          </div>

          {/* Item-by-item 7-stage fulfillment pipeline */}
          {trackedOrder.items.map((item) => {
            const currentIndex = TRACKING_STAGES.indexOf(item.status);
            const isCancelled = item.status === 'Cancelled';

            return (
              <div
                key={item.id}
                className="p-6 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] space-y-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[rgba(0,233,149,0.12)]">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <Package className="w-4 h-4 text-[#00E995]" />
                      <h2 className="font-display text-lg font-bold text-[#F2FFF7]">
                        {item.product_name} × {item.quantity}
                      </h2>
                    </div>
                    <p className="text-xs text-[#9CB7A8]">
                      Seller: <strong className="text-[#F2FFF7]">{item.store_name}</strong> · Carrier: {item.delivery_partner} · Tracking ID:{' '}
                      <span className="font-mono text-[#00E995]">{item.tracking_id}</span>
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="text-xs text-[#9CB7A8]">
                      {item.estimated_delivery ? `Estimated Delivery: ${formatDate(item.estimated_delivery)}` : 'Fulfillment Active'}
                    </p>
                    <p className={`text-sm font-bold mt-0.5 ${isCancelled ? 'text-red-400' : 'text-[#00E995]'}`}>
                      Current Status: {item.status}
                    </p>
                  </div>
                </div>

                {/* 7-Stage Pipeline */}
                {!isCancelled ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {TRACKING_STAGES.map((stage, idx) => {
                      const reached = currentIndex >= idx;
                      return (
                        <div
                          key={stage}
                          className={`p-3 rounded-xl border transition-colors ${
                            reached
                              ? 'bg-[#10291D] border-[#00C878]/60 text-[#F2FFF7]'
                              : 'bg-[#06130D] border-[rgba(0,233,149,0.1)] text-[#9CB7A8]/60'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-mono text-[11px] tabular-nums">0{idx + 1}</span>
                            {reached ? (
                              <CheckCircle2 className="w-4 h-4 text-[#00E995]" />
                            ) : (
                              <Truck className="w-3.5 h-3.5 opacity-40" />
                            )}
                          </div>
                          <p className="text-xs font-medium leading-tight">{stage}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/30 flex items-center gap-3 text-xs text-red-200">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>Order Cancelled — {item.cancel_reason || 'Refund initiated to original payment method.'}</span>
                  </div>
                )}

                {/* Status History + Cancel/Return Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                  <div className="lg:col-span-8 space-y-2.5">
                    <h3 className="text-xs font-semibold text-[#9CB7A8]">Verified Status History</h3>
                    <div className="divide-y divide-[rgba(0,233,149,0.08)] rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.12)]">
                      {item.history.map((h) => (
                        <div key={h.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-semibold text-[#F2FFF7]">{h.status}</span>
                            <span className="text-[#9CB7A8]"> — {h.note}</span>
                          </div>
                          <span className="font-mono text-[11px] text-[#9CB7A8] shrink-0 tabular-nums">
                            {formatDateTime(h.created_at)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-3">
                    <h3 className="text-xs font-semibold text-[#9CB7A8]">Order Controls</h3>
                    <div className="p-4 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.12)] space-y-3 text-xs">
                      {trackedOrder.isOwner && !['Shipped', 'Out for delivery', 'Delivered', 'Cancelled'].includes(item.status) && (
                        <button
                          type="button"
                          onClick={() => handleCancelItem(item.id)}
                          className="w-full py-2 px-3 rounded-lg bg-red-950/50 hover:bg-red-900/50 border border-red-500/30 text-red-200 font-medium"
                        >
                          Cancel Item Before Dispatch
                        </button>
                      )}

                      {trackedOrder.isOwner && item.status === 'Delivered' && !item.return_status && (
                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() => handleReturnItem(item.id, 'Return')}
                            className="w-full py-2 px-3 rounded-lg bg-[#10291D] hover:bg-[#163828] border border-[rgba(0,233,149,0.2)] text-[#F2FFF7] font-medium flex items-center justify-center gap-1.5"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-[#00E995]" />
                            <span>Request Return</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReturnItem(item.id, 'Replacement')}
                            className="w-full py-2 px-3 rounded-lg bg-[#10291D] hover:bg-[#163828] border border-[rgba(0,233,149,0.2)] text-[#F2FFF7] font-medium"
                          >
                            Request Replacement
                          </button>
                        </div>
                      )}

                      {item.return_status && (
                        <p className="text-[#00E995]">
                          {item.return_type} Status: {item.return_status}
                        </p>
                      )}

                      {!trackedOrder.isOwner && (
                        <p className="text-[#9CB7A8]">
                          Sign in as the purchasing customer to manage cancellations or return requests.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
