import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Scale, Search, Sparkles, Star, Verified } from 'lucide-react';
import { formatINR } from '../lib/api.js';
import { ProductVisual } from '../components/ProductVisual.jsx';

export function MarketplaceView({
  products,
  categories,
  stores,
  banners,
  recentlyViewed,
  compareIds,
  onSelectProduct,
  onSelectStore,
  onAddToCart,
  onToggleCompare,
  onOpenAssistant,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [collectionTab, setCollectionTab] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.store_name.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (collectionTab === 'flash') list = list.filter((p) => p.is_flash_sale);
    else if (collectionTab === 'trending') list = list.filter((p) => p.is_trending);
    else if (collectionTab === 'bestsellers') list = [...list].sort((a, b) => b.sales_count - a.sales_count);
    else if (collectionTab === 'recent') list = [...list].sort((a, b) => b.id - a.id);

    if (sortBy === 'price_asc') list.sort((a, b) => a.effective_price - b.effective_price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.effective_price - a.effective_price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating_avg - a.rating_avg);

    return list;
  }, [products, searchQuery, selectedCategory, collectionTab, sortBy]);

  const activeBanner = banners?.[0];

  return (
    <div className="space-y-16 pb-20">
      {/* Slim Dismissible / Subtle Campaign Bar if banner exists */}
      {activeBanner && (
        <div className="border-b border-[rgba(0,233,149,0.12)] bg-[#0B1D14]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-10 flex items-center justify-between text-xs text-[#9CB7A8]">
            <span className="truncate">{activeBanner.title} — {activeBanner.subtitle}</span>
            <button
              type="button"
              onClick={() => setCollectionTab('flash')}
              className="text-[#00E995] hover:underline whitespace-nowrap shrink-0 ml-4 font-medium"
            >
              {activeBanner.cta_text}
            </button>
          </div>
        </div>
      )}

      {/* Hero Showcase */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl overflow-hidden emerald-surface">
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#00E995]">
                BGLCart Verified Marketplace · Multi-Vendor Flagship Storefronts
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F2FFF7] leading-[1.08] text-balance">
                The Future of Shopping.
              </h1>
              <p className="text-base text-[#9CB7A8] max-w-xl leading-relaxed">
                Discover more and shop smarter across verified independent hardware makers. Compare studio specifications side by side, track orders step by step, and earn Emerald loyalty rewards.
              </p>
            </div>

            {/* Integrated Search + AI Launch */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#9CB7A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search smartphones, audio, cameras, sellers..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.2)] text-sm text-[#F2FFF7] placeholder:text-[#9CB7A8]/60 focus:outline-none focus:border-[#00E995]"
                  />
                </div>
                <button
                  type="button"
                  onClick={onOpenAssistant}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ask AI Assistant</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#9CB7A8]">
                <span>Verified Storefronts</span>
                <span aria-hidden="true">·</span>
                <span>7-Stage Order Tracking</span>
                <span aria-hidden="true">·</span>
                <span>Use Code <strong className="font-mono text-[#00E995]">BGL10</strong> for 10% Off</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[430px] bg-[#06130D]">
            <img
              src="/src/assets/images/hero_bglcart_flagship_1797311280067.jpg"
              alt="BGLCart flagship titanium smartphone, wireless studio headphones, and smartwatch"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06130D]/80 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* Primary Catalog Grid */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[rgba(0,233,149,0.12)]">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F2FFF7]">Featured Marketplace Catalog</h2>
            <p className="text-sm text-[#9CB7A8] mt-0.5">
              Curated electronics, optics, and workspace hardware direct from verified sellers
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] overflow-x-auto">
              {[
                { key: 'all', label: 'All' },
                { key: 'flash', label: 'Flash Deals' },
                { key: 'trending', label: 'Trending' },
                { key: 'bestsellers', label: 'Best Sellers' },
                { key: 'recent', label: 'New Arrivals' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCollectionTab(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    collectionTab === tab.key
                      ? 'bg-[#087B4C] text-[#F2FFF7]'
                      : 'text-[#9CB7A8] hover:text-[#F2FFF7]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="px-3 py-2 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.16)] text-xs text-[#F2FFF7]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] text-center space-y-3">
            <p className="text-base font-semibold text-[#F2FFF7]">No matching products found</p>
            <p className="text-sm text-[#9CB7A8]">Clear your search or switch categories to explore all available hardware.</p>
            <button
              type="button"
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setCollectionTab('all'); }}
              className="px-4 py-2 rounded-lg bg-[#00C878] text-[#06130D] text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const isCompared = compareIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="group rounded-2xl bg-[#10291D]/65 border border-[rgba(0,233,149,0.15)] hover:border-[#00C878]/50 overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.slug)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#06130D] text-left"
                  >
                    <ProductVisual
                      imageUrl={product.image_url}
                      visualVariant={product.visual_variant}
                      alt={product.name}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#9CB7A8]">
                        <span className="truncate">
                          {product.brand} · {product.category}
                          {product.is_flash_sale ? ' · Flash Deal' : ''}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[#F2FFF7] shrink-0 tabular-nums">
                          <Star className="w-3 h-3 text-[#00E995] fill-[#00E995]" />
                          {product.rating_avg}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.slug)}
                        className="font-display text-base font-semibold text-[#F2FFF7] hover:text-[#00E995] text-left block w-full truncate transition-colors"
                      >
                        {product.name}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectStore(product.store_slug)}
                        className="text-xs text-[#9CB7A8] hover:text-[#00E995] inline-flex items-center gap-1 transition-colors"
                      >
                        <span>{product.store_name}</span>
                        {product.store_verified && <Verified className="w-3 h-3 text-[#00C878]" />}
                      </button>
                    </div>

                    <div className="pt-3 border-t border-[rgba(0,233,149,0.1)] flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-lg font-bold text-[#F2FFF7] tabular-nums">
                            {formatINR(product.effective_price)}
                          </span>
                          {product.discount_percent > 0 && (
                            <span className="font-mono text-xs text-[#9CB7A8] line-through tabular-nums">
                              {formatINR(product.price)}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#9CB7A8] tabular-nums">
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                          {product.discount_percent > 0 ? ` · Save ${product.discount_percent}%` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleCompare(product)}
                          title={isCompared ? 'Remove from comparison' : 'Add to compare'}
                          className={`p-2 rounded-lg border text-xs transition-colors ${
                            isCompared
                              ? 'bg-[#087B4C] border-[#00E995] text-[#F2FFF7]'
                              : 'bg-[#06130D] border-[rgba(0,233,149,0.16)] text-[#9CB7A8] hover:text-[#F2FFF7]'
                          }`}
                        >
                          {isCompared ? <Check className="w-4 h-4" /> : <Scale className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          disabled={product.stock === 0}
                          onClick={() => onAddToCart(product)}
                          className="px-3.5 py-2 rounded-lg bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap"
                        >
                          {product.stock === 0 ? 'Sold Out' : 'Add to Bag'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Viewed + Verified Seller Storefronts */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        {recentlyViewed.length > 0 && (
          <div className="pb-10 border-b border-[rgba(0,233,149,0.12)] space-y-4">
            <h3 className="font-display text-lg font-bold text-[#F2FFF7]">Recently Viewed</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentlyViewed.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProduct(p.slug)}
                  className="p-3 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] hover:border-[#00C878] flex items-center gap-3 text-left transition-colors"
                >
                  <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                    <ProductVisual imageUrl={p.image_url} visualVariant={p.visual_variant} alt={p.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F2FFF7] truncate">{p.name}</p>
                    <p className="font-mono text-xs text-[#00E995] tabular-nums mt-0.5">{formatINR(p.effective_price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F2FFF7]">Verified Seller Storefronts</h2>
            <p className="text-sm text-[#9CB7A8] mt-0.5">
              Visit dedicated maker storefronts with independent catalogs, offers, and verified buyer ratings
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stores.map((store) => (
            <button
              key={store.id}
              type="button"
              onClick={() => onSelectStore(store.slug)}
              className="p-6 rounded-2xl metallic-sheen border border-[rgba(0,233,149,0.16)] hover:border-[#00E995]/50 text-left flex flex-col justify-between gap-5 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#9CB7A8]">
                  <span>{store.location || 'India'}</span>
                  <span className="font-mono text-[#F2FFF7] tabular-nums">
                    ★ {store.rating_avg} · {store.total_products} products
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-[#F2FFF7]">{store.name}</h3>
                  {store.is_verified && <Verified className="w-4 h-4 text-[#00E995] shrink-0" />}
                </div>
                <p className="text-sm text-[#9CB7A8] line-clamp-2">{store.description}</p>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#00E995]">
                <span className="font-mono">/store/{store.slug}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
