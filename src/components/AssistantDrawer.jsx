import React, { useState } from 'react';
import { ArrowRight, Send, Sparkles, X } from 'lucide-react';
import { apiRequest, formatINR } from '../lib/api.js';
import { ProductVisual } from './ProductVisual.jsx';

const SUGGESTED_PROMPTS = [
  'Find me a smartphone under ₹20,000 with a good camera',
  'Compare wireless noise-canceling audio products',
  'Show current flash deals and discounts',
  'Recommend a workstation laptop with 32GB memory',
];

export function AssistantDrawer({ isOpen, onClose, onSelectProduct, onAddToCart, onToggleCompare }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: 'Ask me to find products within a budget, compare specifications, or surface live deals from verified BGLCart sellers.',
      products: [],
    },
  ]);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function sendQuery(promptText) {
    const query = String(promptText || input).trim();
    if (!query || loading) return;

    const userMsg = { role: 'user', text: query, products: [] };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = nextHistory
        .filter((m) => m.text)
        .map((m) => ({ role: m.role, text: m.text }));
      const res = await apiRequest('/assistant/query', {
        method: 'POST',
        body: { message: query, history: historyPayload.slice(-6) },
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: res.reply,
          products: res.products || [],
          mode: res.mode,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `Assistant request error: ${err.message}`,
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl h-full bg-[#0B1D14] border-l border-[rgba(0,233,149,0.2)] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(0,233,149,0.15)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#10291D] border border-[#00C878]/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#00E995]" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#F2FFF7]">BGLCart Shopping Assistant</h2>
              <p className="text-xs text-[#9CB7A8]">Grounded directly in live inventory & pricing</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="p-2 rounded-lg text-[#9CB7A8] hover:text-[#F2FFF7] hover:bg-[#10291D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 1 && (
            <div className="space-y-2">
              <p className="text-xs text-[#9CB7A8]">Try asking:</p>
              <div className="grid grid-cols-1 gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendQuery(prompt)}
                    className="text-left px-3.5 py-2.5 rounded-xl bg-[#10291D]/70 hover:bg-[#10291D] border border-[rgba(0,233,149,0.14)] text-xs text-[#F2FFF7] flex items-center justify-between gap-2 transition-colors"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#00E995] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-[#087B4C] text-[#F2FFF7]'
                    : 'bg-[#10291D] border border-[rgba(0,233,149,0.15)] text-[#F2FFF7]'
                }`}
              >
                {msg.text}
              </div>

              {msg.products && msg.products.length > 0 && (
                <div className="mt-3 w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {msg.products.map((prod) => (
                    <div
                      key={prod.id}
                      className="p-3 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.16)] flex flex-col gap-2.5"
                    >
                      <div className="flex gap-2.5 items-center">
                        <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0 border border-[rgba(0,233,149,0.12)]">
                          <ProductVisual imageUrl={prod.image_url} visualVariant={prod.visual_variant} alt={prod.name} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => { onSelectProduct(prod.slug); onClose(); }}
                            className="text-xs font-semibold text-[#F2FFF7] hover:text-[#00E995] truncate block text-left w-full"
                          >
                            {prod.name}
                          </button>
                          <p className="text-[11px] text-[#9CB7A8] truncate">{prod.store_name}</p>
                          <p className="font-mono text-xs font-bold text-[#00E995] tabular-nums mt-0.5">
                            {formatINR(prod.effective_price)}
                            {prod.discount_percent > 0 && (
                              <span className="ml-1.5 text-[10px] text-[#9CB7A8] line-through">
                                {formatINR(prod.price)}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => onAddToCart(prod)}
                          className="flex-1 py-1.5 rounded-lg bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-[11px] font-semibold"
                        >
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleCompare(prod)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#10291D] border border-[rgba(0,233,149,0.15)] text-[11px] text-[#F2FFF7] hover:border-[#00E995]"
                        >
                          Compare
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-xs text-[#9CB7A8] px-2">Searching live BGLCart catalog...</div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(input);
          }}
          className="p-4 border-t border-[rgba(0,233,149,0.15)] bg-[#06130D]"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask by budget, camera, specs, or deals..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#0B1D14] border border-[rgba(0,233,149,0.2)] text-sm text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send query"
              className="px-4 py-2.5 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] font-semibold transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
