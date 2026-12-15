import React from 'react';
import { Plus, Scale, Trash2 } from 'lucide-react';
import { formatINR } from '../lib/api.js';
import { ProductVisual } from '../components/ProductVisual.jsx';

export function CompareView({
  products,
  compareIds,
  onToggleCompare,
  onAddToCart,
  onSelectProduct,
  onBrowseMarketplace,
}) {
  const compared = products.filter((p) => compareIds.includes(p.id)).slice(0, 4);
  const specKeys = Array.from(
    new Set(compared.flatMap((p) => Object.keys(p.specs || {})))
  );

  const suggestions = products.filter((p) => !compareIds.includes(p.id)).slice(0, 4);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 space-y-10 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#F2FFF7]">Product Comparison Matrix</h1>
          <p className="text-sm text-[#9CB7A8] mt-1">
            Compare specifications, discounts, seller warranty, and availability side by side (up to 4 products).
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseMarketplace}
          className="px-4 py-2.5 rounded-xl bg-[#10291D] border border-[rgba(0,233,149,0.2)] hover:border-[#00E995] text-xs font-semibold text-[#F2FFF7] self-start"
        >
          Browse Catalog
        </button>
      </div>

      {compared.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] text-center space-y-4">
          <Scale className="w-8 h-8 text-[#00C878] mx-auto" />
          <h2 className="font-display text-lg font-bold text-[#F2FFF7]">No products selected for comparison</h2>
          <p className="text-sm text-[#9CB7A8] max-w-md mx-auto">
            Click the scale icon on any marketplace product card, or pick flagship items below to compare immediately.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[rgba(0,233,149,0.18)] bg-[#0B1D14]">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[rgba(0,233,149,0.15)]">
                <th className="w-48 p-5 text-xs font-semibold text-[#9CB7A8] align-top">Attribute</th>
                {compared.map((p) => (
                  <th key={p.id} className="p-5 align-top border-l border-[rgba(0,233,149,0.1)]">
                    <div className="space-y-3">
                      <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#06130D] border border-[rgba(0,233,149,0.12)]">
                        <ProductVisual imageUrl={p.image_url} visualVariant={p.visual_variant} alt={p.name} />
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p.slug)}
                          className="font-display text-sm font-bold text-[#F2FFF7] hover:text-[#00E995] text-left"
                        >
                          {p.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleCompare(p)}
                          aria-label={`Remove ${p.name}`}
                          className="p-1 text-[#9CB7A8] hover:text-red-400 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={p.stock === 0}
                        onClick={() => onAddToCart(p)}
                        className="w-full py-2 px-3 rounded-lg bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-xs font-semibold disabled:opacity-40"
                      >
                        {p.stock === 0 ? 'Out of Stock' : 'Add to Bag'}
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(0,233,149,0.1)] text-xs">
              <tr>
                <td className="p-4 font-medium text-[#9CB7A8]">Seller</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 text-[#F2FFF7] border-l border-[rgba(0,233,149,0.1)]">{p.store_name}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#9CB7A8]">Brand</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 text-[#F2FFF7] border-l border-[rgba(0,233,149,0.1)]">{p.brand}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#9CB7A8]">Price</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 font-mono text-sm font-bold text-[#00E995] tabular-nums border-l border-[rgba(0,233,149,0.1)]">
                    {formatINR(p.effective_price)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#9CB7A8]">Discount</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 font-mono text-[#F2FFF7] tabular-nums border-l border-[rgba(0,233,149,0.1)]">
                    {p.discount_percent > 0 ? `${p.discount_percent}% Off (MRP ${formatINR(p.price)})` : 'Standard Pricing'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#9CB7A8]">Rating</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 font-mono text-[#F2FFF7] tabular-nums border-l border-[rgba(0,233,149,0.1)]">
                    ★ {p.rating_avg} ({p.review_count})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#9CB7A8]">Availability</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 text-[#F2FFF7] tabular-nums border-l border-[rgba(0,233,149,0.1)]">
                    {p.stock > 0 ? `In Stock (${p.stock} units)` : 'Out of Stock'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#9CB7A8]">Warranty</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 text-[#F2FFF7] border-l border-[rgba(0,233,149,0.1)]">{p.warranty}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#9CB7A8]">Delivery</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 text-[#F2FFF7] border-l border-[rgba(0,233,149,0.1)]">{p.delivery_info}</td>
                ))}
              </tr>
              {specKeys.map((key) => (
                <tr key={key}>
                  <td className="p-4 font-medium text-[#9CB7A8]">{key}</td>
                  {compared.map((p) => (
                    <td key={p.id} className="p-4 font-mono text-[#F2FFF7] border-l border-[rgba(0,233,149,0.1)]">
                      {p.specs?.[key] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {compared.length < 4 && suggestions.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[#F2FFF7]">Quick Add to Comparison</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {suggestions.map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.14)] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F2FFF7] truncate">{p.name}</p>
                  <p className="font-mono text-xs text-[#00E995] tabular-nums">{formatINR(p.effective_price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleCompare(p)}
                  className="p-2 rounded-lg bg-[#10291D] hover:bg-[#087B4C] text-[#F2FFF7] shrink-0"
                  title="Add to compare"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
