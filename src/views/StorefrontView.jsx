import React, { useEffect, useState } from 'react';
import { ArrowLeft, Mail, MapPin, Phone, Star, Tag, Verified } from 'lucide-react';
import { apiRequest, formatDate, formatINR } from '../lib/api.js';
import { ProductVisual } from '../components/ProductVisual.jsx';

export function StoresDirectoryView({ stores, onSelectStore }) {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 space-y-8 pb-20">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#F2FFF7]">Seller Storefronts & Performance Directory</h1>
        <p className="text-sm text-[#9CB7A8] max-w-2xl">
          Every BGLCart merchant operates an independent verified storefront with transparent ratings, catalog specialties, and direct storefront promotions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stores.map((store, idx) => (
          <button
            key={store.id}
            type="button"
            onClick={() => onSelectStore(store.slug)}
            className="p-6 rounded-2xl emerald-surface hover:border-[#00E995]/50 text-left flex flex-col justify-between gap-6 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#9CB7A8]">
                <span className="font-mono text-[#00E995]">Rank #{idx + 1}</span>
                <span className="font-mono text-[#F2FFF7] tabular-nums">
                  ★ {store.rating_avg} · {store.review_count} reviews
                </span>
              </div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-xl font-bold text-[#F2FFF7]">{store.name}</h2>
                {store.is_verified && <Verified className="w-4 h-4 text-[#00E995] shrink-0" />}
              </div>
              <p className="text-sm text-[#9CB7A8] leading-relaxed">{store.description}</p>
            </div>

            <div className="pt-4 border-t border-[rgba(0,233,149,0.12)] flex items-center justify-between text-xs text-[#9CB7A8]">
              <span className="tabular-nums">{store.total_products} products · {store.total_units_sold} sold</span>
              <span className="font-mono text-[#00E995]">Visit Store</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function StorefrontView({ slug, onBack, onSelectProduct, onAddToCart }) {
  const [data, setData] = useState(null);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiRequest(`/stores/slug/${slug}`)
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 text-sm text-[#9CB7A8]">Loading storefront...</div>;
  }

  if (error || !data?.store) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 space-y-4">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs text-[#00E995]">
          <ArrowLeft className="w-4 h-4" /> All Stores
        </button>
        <p className="text-sm text-red-300">{error || 'Storefront not found.'}</p>
      </div>
    );
  }

  const { store, products, categories, offers, reviews } = data;
  const visibleProducts = category === 'All' ? products : products.filter((p) => p.category === category);

  const bannerGradient =
    store.banner_theme === 'metallic-slate'
      ? 'from-[#10291D] via-[#0B1D14] to-[#1A3528]'
      : store.banner_theme === 'deep-forest'
        ? 'from-[#06130D] via-[#087B4C]/35 to-[#0B1D14]'
        : 'from-[#0B1D14] via-[#10291D] to-[#087B4C]/30';

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-12 pb-20">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#9CB7A8] hover:text-[#00E995]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Store Directory</span>
      </button>

      {/* Storefront Hero Banner */}
      <div className={`rounded-2xl p-8 sm:p-10 bg-gradient-to-br ${bannerGradient} border border-[rgba(0,233,149,0.2)] space-y-6`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-[#06130D] border border-[#00C878]/50 flex items-center justify-center font-display text-2xl font-bold text-[#00E995] shrink-0">
              {store.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-3xl font-bold text-[#F2FFF7]">{store.name}</h1>
                {store.is_verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#00E995]">
                    <Verified className="w-4 h-4" /> Verified BGLCart Seller
                  </span>
                )}
              </div>
              <p className="text-sm text-[#9CB7A8] max-w-2xl leading-relaxed">{store.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-[rgba(0,233,149,0.12)] shrink-0">
            <div>
              <p className="text-xs text-[#9CB7A8]">Store Rating</p>
              <p className="font-mono text-xl font-bold text-[#F2FFF7] tabular-nums mt-0.5">★ {store.rating_avg}</p>
            </div>
            <div>
              <p className="text-xs text-[#9CB7A8]">Catalog</p>
              <p className="font-mono text-xl font-bold text-[#F2FFF7] tabular-nums mt-0.5">{products.length}</p>
            </div>
            <div>
              <p className="text-xs text-[#9CB7A8]">Reviews</p>
              <p className="font-mono text-xl font-bold text-[#F2FFF7] tabular-nums mt-0.5">{store.review_count}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-[rgba(0,233,149,0.12)] text-xs text-[#9CB7A8]">
          {store.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#00C878]" /> {store.location}
            </span>
          )}
          {store.contact_email && (
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#00C878]" /> {store.contact_email}
            </span>
          )}
          {store.contact_phone && (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#00C878]" /> {store.contact_phone}
            </span>
          )}
        </div>
      </div>

      {/* Storefront Offers */}
      {offers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((offer) => (
            <div key={offer.code} className="p-4 rounded-xl bg-[#10291D]/70 border border-[rgba(0,233,149,0.18)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Tag className="w-4 h-4 text-[#00E995] shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#F2FFF7]">{offer.description}</p>
                  <p className="text-[11px] text-[#9CB7A8]">Min order {formatINR(offer.min_order_amount)}</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-[#00E995] shrink-0">{offer.code}</span>
            </div>
          ))}
        </div>
      )}

      {/* Store Catalog */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#F2FFF7]">Available Products</h2>
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)]">
            {['All', ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  category === cat ? 'bg-[#087B4C] text-[#F2FFF7]' : 'text-[#9CB7A8] hover:text-[#F2FFF7]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className="rounded-2xl bg-[#10291D]/65 border border-[rgba(0,233,149,0.15)] overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product.slug)}
                className="aspect-[4/3] w-full overflow-hidden bg-[#06130D]"
              >
                <ProductVisual imageUrl={product.image_url} visualVariant={product.visual_variant} alt={product.name} />
              </button>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-[#9CB7A8]">{product.brand} · {product.category}</p>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.slug)}
                    className="font-display text-base font-semibold text-[#F2FFF7] hover:text-[#00E995] text-left mt-1 block"
                  >
                    {product.name}
                  </button>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[rgba(0,233,149,0.1)]">
                  <span className="font-mono text-lg font-bold text-[#F2FFF7] tabular-nums">
                    {formatINR(product.effective_price)}
                  </span>
                  <button
                    type="button"
                    disabled={product.stock === 0}
                    onClick={() => onAddToCart(product)}
                    className="px-3.5 py-2 rounded-lg bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-semibold disabled:opacity-40"
                  >
                    {product.stock === 0 ? 'Sold Out' : 'Add to Bag'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Store Reviews */}
      <div className="space-y-4 pt-6 border-t border-[rgba(0,233,149,0.12)]">
        <h2 className="font-display text-xl font-bold text-[#F2FFF7]">Store Buyer Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-[#9CB7A8]">No reviews recorded for this storefront yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#9CB7A8]">
                  <span>{rev.author_name} · {rev.product_name}</span>
                  <span className="font-mono text-[#00E995] inline-flex items-center gap-1">
                    <Star className="w-3 h-3 fill-[#00E995]" /> {rev.rating}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#F2FFF7]">{rev.title}</p>
                <p className="text-xs text-[#9CB7A8]">{rev.comment}</p>
                <p className="text-[11px] text-[#9CB7A8]/70">{formatDate(rev.created_at)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
