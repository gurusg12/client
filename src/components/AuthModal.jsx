import React, { useState } from 'react';
import { ShieldCheck, Store, User, X } from 'lucide-react';
import { apiRequest } from '../lib/api.js';

export function AuthModal({ isOpen, onClose, onAuthSuccess, onOpenAdmin }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login'
        ? { email, password }
        : { name, email, password, role, storeName, storeDescription, referralCode };
      const data = await apiRequest(endpoint, { method: 'POST', body: payload });
      if (!data?.token || !data?.user) {
        throw new Error('Authentication response was incomplete. Check your backend API connection (VITE_API_URL).');
      }
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail) {
    setMode('login');
    setEmail(demoEmail);
    setPassword('BglCart@2026');
    setError('');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-[#0B1D14] border border-[rgba(0,233,149,0.2)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(0,233,149,0.12)]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F2FFF7]">
              {mode === 'login' ? 'Sign in to BGLCart' : 'Create BGLCart Account'}
            </h2>
            <p className="text-xs text-[#9CB7A8] mt-0.5">
              Shop verified storefronts, track orders, and earn Emerald rewards
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-[#9CB7A8] hover:text-[#F2FFF7] hover:bg-[#10291D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.12)]">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'login' ? 'bg-[#10291D] text-[#00E995]' : 'text-[#9CB7A8] hover:text-[#F2FFF7]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'register' ? 'bg-[#10291D] text-[#00E995]' : 'text-[#9CB7A8] hover:text-[#F2FFF7]'
              }`}
            >
              Create Account
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium border transition-colors ${
                    role === 'customer'
                      ? 'bg-[#10291D] border-[#00C878] text-[#F2FFF7]'
                      : 'bg-[#06130D] border-[rgba(0,233,149,0.12)] text-[#9CB7A8]'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-[#00C878]" />
                  <span>Customer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium border transition-colors ${
                    role === 'seller'
                      ? 'bg-[#10291D] border-[#00C878] text-[#F2FFF7]'
                      : 'bg-[#06130D] border-[rgba(0,233,149,0.12)] text-[#9CB7A8]'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 text-[#00C878]" />
                  <span>Open Storefront</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9CB7A8] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aria Deshmukh"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-sm text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#9CB7A8] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-sm text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CB7A8] mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-sm text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
            />
          </div>

          {mode === 'register' && role === 'seller' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#9CB7A8] mb-1.5">Storefront Business Name</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Nova Precision Electronics"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-sm text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CB7A8] mb-1.5">Storefront Description</label>
                <input
                  type="text"
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  placeholder="Curated hardware and flagship consumer devices"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-sm text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
                />
              </div>
            </>
          )}

          {mode === 'register' && role === 'customer' && (
            <div>
              <label className="block text-xs font-medium text-[#9CB7A8] mb-1.5">Referral Code (Optional)</label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="ARIA-BGL26"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06130D] border border-[rgba(0,233,149,0.18)] text-sm text-[#F2FFF7] uppercase focus:outline-none focus:border-[#00E995]"
              />
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-[#00C878] hover:bg-[#00E995] text-[#06130D] text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          {mode === 'login' && (
            <div className="pt-3 border-t border-[rgba(0,233,149,0.12)] space-y-2">
              <p className="text-xs text-[#9CB7A8]">Quick Demo Access:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('aria@bglcart.shop')}
                  className="py-2 px-3 rounded-lg bg-[#10291D] hover:bg-[#163828] border border-[rgba(0,233,149,0.15)] text-xs text-[#F2FFF7] text-left"
                >
                  Customer Demo
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('founder@aetherquantum.in')}
                  className="py-2 px-3 rounded-lg bg-[#10291D] hover:bg-[#163828] border border-[rgba(0,233,149,0.15)] text-xs text-[#F2FFF7] text-left"
                >
                  Seller Demo
                </button>
              </div>
              <button
                type="button"
                onClick={() => { onClose(); onOpenAdmin(); }}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs text-[#9CB7A8] hover:text-[#00E995] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Super Admin Portal & First-Run Setup</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
