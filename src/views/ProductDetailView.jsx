import React, { useEffect, useState } from 'react';
import { ArrowLeft, BellRing, Check, MessageSquare, Scale, Shield, Star, Truck, Verified } from 'lucide-react';
import { apiRequest, formatDate, formatINR } from '../lib/api.js';
import { ProductVisual } from '../components/ProductVisual.jsx';

export function ProductDetailView({
  slug,
  token,
  user,
  compareIds,
  onBack,
  onSelectStore,
  onSelectProduct,
  onAddToCart,
  onToggleCompare,
  onOpenAuth,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [actionNote, setActionNote] = useState('');

  async function loadProduct() {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/catalog/products/${slug}`, { token });
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProduct();
  }, [slug, token]);

  async function handleAlert(alertType) {
    if (!user) return onOpenAuth();
    try {
      await apiRequest(`/catalog/products/${data.product.id}/alerts`, {
        method: 'POST',
        token,
        body: { alertType },
      });
      setActionNote(
        alertType === 'price_drop'
          ? 'Subscribed to price-drop notifications.'
          : 'Subscribed to back-in-stock notifications.'
      );
      loadProduct();
    } catch (err) {
      setActionNote(err.message);
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    if (!user) return onOpenAuth();
    try {
      const res = await apiRequest(`/catalog/products/${data.product.id}/reviews`, {
        method: 'POST',
        token,
        body: { rating, title: reviewTitle, comment: reviewComment },
      });
      setReviewTitle('');
      setReviewComment('');
      setActionNote(
        res.pointsAwarded > 0
          ? `Review published. ${res.pointsAwarded} verified review reward points credited.`
          : 'Review published.'
      );
      loadProduct();
    } catch (err) {
      setActionNote(err.message);
    }
  }

  async function submitQuestion(e) {
    e.preventDefault();
    if (!user) return onOpenAuth();
    try {
      await apiRequest(`/catalog/products/${data.product.id}/qa`, {
        method: 'POST',
        token,
        body: { question: questionText },
      });
      setQuestionText('');
      setActionNote('Question submitted to the seller.');
      loadProduct();
    } catch (err) {
      setActionNote(err.message);
    }
  }

  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 text-sm text-[#9CB7A8]">
        Loading product specifications...
      </div>
    );
  }

  if (error || !data?.product) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 space-y-4">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm text-[#00E995]">
          <ArrowLeft className="w-4 h-4" /> Back to Marketplace
        </button>
        <p className="text-red-300">{error || 'Product not found.'}</p>
      </div>
    );
  }

  const { product, reviews, qa, related, userAlerts } = data;
  const isCompared = compareIds.includes(product.id);
  const specEntries = Object.entries(product.specs || {});

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-14 pb-20">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#9CB7A8] hover:text-[#00E995] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Marketplace</span>
      </button>

      {/* Contiguous Sticky Media + Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-2xl overflow-hidden bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] aspect-[4/3]">
          <ProductVisual imageUrl={product.image_url} visualVariant={product.visual_variant} alt={product.name} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CB7A8]">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#F2FFF7] font-mono tabular-nums">
                <Star className="w-3.5 h-3.5 text-[#00E995] fill-[#00E995]" />
                {product.rating_avg} ({product.review_count} reviews)
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F2FFF7] text-balance">
              {product.name}
            </h1>

            <button
              type="button"
              onClick={() => onSelectStore(product.store_slug)}
              className="inline-flex items-center gap-1.5 text-sm text-[#00E995] hover:underline"
            >
              <span>Sold by {product.store_name}</span>
              {product.store_verified && <Verified className="w-4 h-4" />}
            </button>
          </div>

          <div className="p-6 rounded-2xl emerald-surface space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-3xl font-bold text-[#F2FFF7] tabular-nums">
                {formatINR(product.effective_price)}
              </span>
              {product.discount_percent > 0 && (
                <>
                  <span className="font-mono text-base text-[#9CB7A8] line-through tabular-nums">
                    {formatINR(product.price)}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#00E995]">
                    Save {product.discount_percent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#9CB7A8] leading-relaxed">{product.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#9CB7A8]">
              <div className="flex items-start gap-2">
                <Truck className="w-4 h-4 text-[#00C878] shrink-0 mt-0.5" />
                <span>{product.delivery_info}</span>
              </div>
              <div className="flex items-start gap-2">
                <Shield className="w-4 h-4 text-[#00C878] shrink-0 mt-0.5" />
                <span>{product.warranty}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() => onAddToCart(product)}
                className="flex-1 min-w-[180px] py-3 px-6 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-sm font-bold transition-colors disabled:opacity-40"
              >
                {product.stock > 0 ? `Add to Bag · ${product.stock} Available` : 'Currently Out of Stock'}
              </button>
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                className={`px-4 py-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors ${
                  isCompared
                    ? 'bg-[#087B4C] border-[#00E995] text-[#F2FFF7]'
                    : 'bg-[#06130D] border-[rgba(0,233,149,0.2)] text-[#F2FFF7] hover:border-[#00E995]'
                }`}
              >
                {isCompared ? <Check className="w-4 h-4" /> : <Scale className="w-4 h-4" />}
                <span>{isCompared ? 'In Compare' : 'Compare'}</span>
              </button>
            </div>

            <div className="pt-2 border-t border-[rgba(0,233,149,0.12)] flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleAlert('price_drop')}
                className="inline-flex items-center gap-1.5 text-xs text-[#9CB7A8] hover:text-[#00E995]"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>
                  {userAlerts?.includes('price_drop') ? 'Price-Drop Alert Active' : 'Notify on Price Drop'}
                </span>
              </button>
              {product.stock === 0 && (
                <button
                  type="button"
                  onClick={() => handleAlert('back_in_stock')}
                  className="inline-flex items-center gap-1.5 text-xs text-[#9CB7A8] hover:text-[#00E995]"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>
                    {userAlerts?.includes('back_in_stock') ? 'Restock Alert Active' : 'Notify When Back in Stock'}
                  </span>
                </button>
              )}
            </div>

            {actionNote && (
              <p className="text-xs text-[#00E995] pt-1">{actionNote}</p>
            )}
          </div>

          {/* Technical Specifications */}
          <div className="rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[rgba(0,233,149,0.12)]">
              <h2 className="font-display text-sm font-bold text-[#F2FFF7]">Technical Specifications</h2>
            </div>
            <dl className="divide-y divide-[rgba(0,233,149,0.08)]">
              {specEntries.map(([key, val]) => (
                <div key={key} className="px-5 py-3 flex justify-between gap-4 text-xs">
                  <dt className="text-[#9CB7A8]">{key}</dt>
                  <dd className="text-[#F2FFF7] font-mono text-right">{String(val)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Reviews & Q&A Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-[rgba(0,233,149,0.12)]">
        <div className="space-y-5">
          <h2 className="font-display text-xl font-bold text-[#F2FFF7]">Verified Customer Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#9CB7A8]">No reviews yet. Verified buyers earn loyalty points on their first review.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#9CB7A8]">
                    <span>
                      <strong className="text-[#F2FFF7]">{rev.author_name}</strong>
                      {rev.is_verified_purchase ? ' · Verified Purchase' : ''}
                    </span>
                    <span className="font-mono text-[#00E995]">★ {rev.rating}/5</span>
                  </div>
                  <p className="text-sm font-semibold text-[#F2FFF7]">{rev.title}</p>
                  <p className="text-xs text-[#9CB7A8] leading-relaxed">{rev.comment}</p>
                  <p className="text-[11px] text-[#9CB7A8]/70">{formatDate(rev.created_at)}</p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={submitReview} className="p-5 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] space-y-3">
            <h3 className="text-sm font-semibold text-[#F2FFF7]">Write a Review</h3>
            <div className="flex items-center gap-3">
              <label className="text-xs text-[#9CB7A8]">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} Stars</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full px-3.5 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
            />
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share build quality, real-world battery, or delivery experience..."
              className="w-full px-3.5 py-2 rounded-lg bg-[#06130D] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-semibold"
            >
              Submit Review
            </button>
          </form>
        </div>

        <div className="space-y-5">
          <h2 className="font-display text-xl font-bold text-[#F2FFF7]">Product Q&A</h2>
          <form onSubmit={submitQuestion} className="flex gap-2">
            <input
              type="text"
              required
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Ask the seller about compatibility, cables, warranty..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.18)] text-xs text-[#F2FFF7]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#10291D] border border-[rgba(0,233,149,0.2)] hover:border-[#00E995] text-xs font-semibold text-[#F2FFF7] whitespace-nowrap"
            >
              Ask Seller
            </button>
          </form>

          {qa.length === 0 ? (
            <p className="text-sm text-[#9CB7A8]">No questions posted yet.</p>
          ) : (
            <div className="space-y-3">
              {qa.map((item) => (
                <div key={item.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] space-y-2">
                  <div className="flex items-start gap-2">
                    <MessageSquare className="w-4 h-4 text-[#00E995] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-[#F2FFF7]">{item.question}</p>
                      <p className="text-[11px] text-[#9CB7A8]">Asked by {item.asker_name}</p>
                    </div>
                  </div>
                  {item.answer ? (
                    <div className="pl-6 pt-2 border-t border-[rgba(0,233,149,0.08)]">
                      <p className="text-xs text-[#F2FFF7]">{item.answer}</p>
                      <p className="text-[11px] text-[#00C878] mt-0.5">{item.answered_by}</p>
                    </div>
                  ) : (
                    <p className="pl-6 text-[11px] text-[#9CB7A8]">Awaiting seller reply</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {related.length > 0 && (
            <div className="pt-4 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#F2FFF7]">Related in {product.category}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectProduct(rel.slug)}
                    className="p-3 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] hover:border-[#00E995] text-left space-y-2"
                  >
                    <div className="aspect-[4/3] rounded-lg overflow-hidden">
                      <ProductVisual imageUrl={rel.image_url} visualVariant={rel.visual_variant} alt={rel.name} />
                    </div>
                    <p className="text-xs font-semibold text-[#F2FFF7] truncate">{rel.name}</p>
                    <p className="font-mono text-xs text-[#00E995] tabular-nums">{formatINR(rel.effective_price)}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
