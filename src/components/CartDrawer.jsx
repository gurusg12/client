import React, { useState } from 'react';
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { apiRequest, formatINR } from '../lib/api.js';
import { ProductVisual } from './ProductVisual.jsx';

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  user,
  token,
  activeCoupons,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
  onOpenAuth,
}) {
  const [couponCode, setCouponCode] = useState('');
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState('+91 98450 22190');
  const [line1, setLine1] = useState('42 Indiranagar 100ft Rd');
  const [city, setCity] = useState('Bengaluru');
  const [postalCode, setPostalCode] = useState('560038');
  const [paymentMethod, setPaymentMethod] = useState('BGLPay Secure UPI / Card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.effective_price * item.quantity, 0);
  const matchedCoupon = activeCoupons?.find(
    (c) => c.code.toUpperCase() === couponCode.trim().toUpperCase()
  );

  let estimatedCouponSavings = 0;
  if (matchedCoupon && subtotal >= matchedCoupon.min_order_amount) {
    let eligible = subtotal;
    if (matchedCoupon.store_id) {
      eligible = cart
        .filter((i) => i.store_id === matchedCoupon.store_id)
        .reduce((s, i) => s + i.effective_price * i.quantity, 0);
    }
    if (eligible > 0) {
      estimatedCouponSavings =
        matchedCoupon.discount_type === 'percent'
          ? Math.round(eligible * (matchedCoupon.discount_value / 100))
          : Math.min(eligible, matchedCoupon.discount_value);
    }
  }

  const maxRedeemablePts = user
    ? Math.min(
        user.loyalty_points || 0,
        Math.floor(Math.max(0, subtotal - estimatedCouponSavings) * 0.25)
      )
    : 0;
  const appliedPoints = Math.min(Math.max(0, Number(redeemPoints) || 0), maxRedeemablePts);
  const estimatedTotal = Math.max(0, subtotal - estimatedCouponSavings - appliedPoints);

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (!user || !token) {
      onOpenAuth();
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/orders', {
        method: 'POST',
        token,
        body: {
          items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })),
          couponCode: couponCode.trim() || null,
          redeemPoints: appliedPoints,
          paymentMethod,
          shippingAddress: {
            fullName: fullName || user.name,
            phone,
            line1,
            city,
            postalCode,
          },
        },
      });
      onClearCart();
      onOrderSuccess(res);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg h-full bg-[#0B1D14] border-l border-[rgba(0,233,149,0.2)] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(0,233,149,0.15)]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#00E995]" />
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-2 rounded-lg text-[#9CB7A8] hover:text-[#F2FFF7] hover:bg-[#10291D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#10291D] border border-[rgba(0,233,149,0.15)] flex items-center justify-center mb-4">
              <ShoppingBag className="w-6 h-6 text-[#00C878]" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#F2FFF7]">Your bag is empty</h3>
            <p className="text-sm text-[#9CB7A8] mt-1 max-w-xs">
              Explore verified storefronts or ask the BGLCart AI Assistant to help compare products.
            </p>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex-1 overflow-y-auto p-6 space-y-5">
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 p-3 rounded-xl bg-[#10291D]/70 border border-[rgba(0,233,149,0.12)]"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 border border-[rgba(0,233,149,0.12)]">
                    <ProductVisual imageUrl={item.image_url} visualVariant={item.visual_variant} alt={item.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#F2FFF7] truncate">{item.name}</p>
                    <p className="text-xs text-[#9CB7A8] truncate">{item.store_name}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-[#00E995] tabular-nums">
                        {formatINR(item.effective_price * item.quantity)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] flex items-center justify-center text-[#F2FFF7] hover:border-[#00E995]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] flex items-center justify-center text-[#F2FFF7] hover:border-[#00E995]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label="Remove item"
                          className="p-1.5 text-[#9CB7A8] hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon & Rewards */}
            <div className="p-4 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.14)] space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Promo code (e.g. BGL10)"
                  className="flex-1 px-3 py-2 rounded-lg bg-[#0B1D14] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7] uppercase focus:outline-none focus:border-[#00E995]"
                />
                {activeCoupons?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCouponCode(activeCoupons[0].code)}
                    className="px-3 py-2 rounded-lg bg-[#10291D] text-xs font-mono text-[#00E995] hover:bg-[#163828] whitespace-nowrap"
                  >
                    Use {activeCoupons[0].code}
                  </button>
                )}
              </div>
              {matchedCoupon && (
                <p className="text-xs text-[#00C878]">
                  {matchedCoupon.funded_by === 'seller' ? 'Seller-funded offer' : 'Platform-funded offer'} · {matchedCoupon.description}
                </p>
              )}

              {user && (user.loyalty_points || 0) >= 100 && (
                <div className="pt-2 border-t border-[rgba(0,233,149,0.1)] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#F2FFF7]">Redeem BGLCart Points</p>
                    <p className="text-[11px] text-[#9CB7A8] tabular-nums">
                      Available: {user.loyalty_points} pts (max {maxRedeemablePts} on this order)
                    </p>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={maxRedeemablePts}
                    value={redeemPoints}
                    onChange={(e) => setRedeemPoints(e.target.value)}
                    className="w-24 px-2.5 py-1.5 rounded-lg bg-[#0B1D14] border border-[rgba(0,233,149,0.18)] text-xs font-mono text-right text-[#F2FFF7]"
                  />
                </div>
              )}
            </div>

            {/* Delivery Details */}
            <div className="p-4 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.14)] space-y-3">
              <p className="text-xs font-semibold text-[#F2FFF7]">Delivery & Payment Details</p>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Recipient Name"
                  className="px-3 py-2 rounded-lg bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
                />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="px-3 py-2 rounded-lg bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
                />
              </div>
              <input
                type="text"
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Street Address"
                className="w-full px-3 py-2 rounded-lg bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="px-3 py-2 rounded-lg bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
                />
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Postal Code"
                  className="px-3 py-2 rounded-lg bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
                />
              </div>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
              >
                <option value="BGLPay Secure UPI / Card">BGLPay Secure UPI / Card</option>
                <option value="NetBanking Instant Escrow">NetBanking Instant Escrow</option>
                <option value="Cash on Delivery (Verified)">Cash on Delivery (Verified)</option>
              </select>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="pt-2 border-t border-[rgba(0,233,149,0.15)] space-y-2 text-xs">
              <div className="flex justify-between text-[#9CB7A8]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
              </div>
              {estimatedCouponSavings > 0 && (
                <div className="flex justify-between text-[#00C878]">
                  <span>Coupon Savings ({matchedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">-{formatINR(estimatedCouponSavings)}</span>
                </div>
              )}
              {appliedPoints > 0 && (
                <div className="flex justify-between text-[#00C878]">
                  <span>Loyalty Points Redeemed</span>
                  <span className="font-mono tabular-nums">-{formatINR(appliedPoints)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#F2FFF7] pt-2 border-t border-[rgba(0,233,149,0.12)]">
                <span>Total Payable</span>
                <span className="font-mono text-[#00E995] tabular-nums">{formatINR(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Confirming Order...'
                  : user
                    ? `Place Order · ${formatINR(estimatedTotal)}`
                    : 'Sign In to Checkout'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
