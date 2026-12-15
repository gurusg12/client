import React, { useState } from 'react';
import { Bell, Menu, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';

export function Header({
  activeView,
  navigate,
  user,
  cartCount,
  compareCount,
  unreadNotifications,
  onOpenCart,
  onOpenAuth,
  onOpenAssistant,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { key: 'marketplace', label: 'Marketplace', path: '/' },
    { key: 'stores', label: 'Stores', path: '/stores' },
    { key: 'compare', label: compareCount > 0 ? `Compare (${compareCount})` : 'Compare', path: '/compare' },
    { key: 'track', label: 'Track Order', path: '/track' },
    { key: 'rewards', label: 'Rewards', path: '/rewards' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(0,233,149,0.15)] bg-[#06130D]/90 backdrop-blur-xl">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00E995] rounded-lg"
        >
          <BrandMark size={30} />
          <span className="font-display text-xl font-bold tracking-tight text-[#F2FFF7]">
            BGLCart
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#9CB7A8]">
          {navItems.map((item) => {
            const isActive = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigate(item.path)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#00E995] border-[#00E995]'
                    : 'border-transparent hover:text-[#F2FFF7] hover:border-[#376C52]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action Cluster */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#F2FFF7] bg-[#10291D] border border-[rgba(0,233,149,0.18)] hover:border-[#00C878] transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00E995]" />
            <span>AI Assistant</span>
          </button>

          {user && (
            <button
              type="button"
              onClick={() => navigate('/rewards')}
              aria-label="Notifications"
              className="relative p-2 rounded-lg text-[#9CB7A8] hover:text-[#F2FFF7] hover:bg-[#10291D] transition-colors shrink-0"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#00C878] text-[#06130D] font-mono text-[10px] font-bold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
          )}

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              {user.role === 'seller' && (
                <button
                  type="button"
                  onClick={() => navigate('/seller')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeView === 'seller'
                      ? 'bg-[#087B4C] text-[#F2FFF7]'
                      : 'bg-[#10291D] text-[#9CB7A8] hover:text-[#F2FFF7]'
                  }`}
                >
                  Seller Hub
                </button>
              )}
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeView === 'admin'
                      ? 'bg-[#087B4C] text-[#F2FFF7]'
                      : 'bg-[#10291D] text-[#9CB7A8] hover:text-[#F2FFF7]'
                  }`}
                >
                  Admin Console
                </button>
              )}
              <button
                type="button"
                onClick={onLogout}
                title={`Signed in as ${user.email}`}
                className="px-3 py-2 rounded-lg text-xs font-medium text-[#9CB7A8] hover:text-[#F2FFF7] bg-[#0B1D14] border border-[rgba(0,233,149,0.15)] whitespace-nowrap shrink-0"
              >
                {user.name.split(' ')[0]} · Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#F2FFF7] bg-[#10291D] border border-[rgba(0,233,149,0.18)] hover:border-[#00C878] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5 text-[#00C878]" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#00C878] text-[#06130D] hover:bg-[#00E995] transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-lg text-[#9CB7A8] hover:text-[#F2FFF7] hover:bg-[#10291D]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[rgba(0,233,149,0.15)] bg-[#0B1D14] px-4 py-3 space-y-2">
          <div className="flex flex-wrap gap-2">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  navigate(item.path);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  activeView === item.key ? 'bg-[#087B4C] text-[#F2FFF7]' : 'text-[#9CB7A8] hover:bg-[#10291D]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                onOpenAssistant();
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg text-sm font-medium text-[#00E995] bg-[#10291D]"
            >
              AI Assistant
            </button>
            {user?.role === 'seller' && (
              <button
                type="button"
                onClick={() => {
                  navigate('/seller');
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#F2FFF7] bg-[#10291D]"
              >
                Seller Hub
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                navigate('/admin');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg text-sm font-medium text-[#9CB7A8] bg-[#10291D]"
            >
              Admin Portal
            </button>
            {!user ? (
              <button
                type="button"
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#00E995] bg-[#10291D]"
              >
                Sign In
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#9CB7A8]"
              >
                Sign Out ({user.name})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
