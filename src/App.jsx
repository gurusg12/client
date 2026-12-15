import React, { useEffect, useState } from 'react';
import { apiRequest } from './lib/api.js';
import { Header } from './components/Header.jsx';
import { BrandMark } from './components/BrandMark.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { AssistantDrawer } from './components/AssistantDrawer.jsx';
import { MarketplaceView } from './views/MarketplaceView.jsx';
import { ProductDetailView } from './views/ProductDetailView.jsx';
import { StorefrontView, StoresDirectoryView } from './views/StorefrontView.jsx';
import { CompareView } from './views/CompareView.jsx';
import { OrderTrackingView } from './views/OrderTrackingView.jsx';
import { RewardsSupportView } from './views/RewardsSupportView.jsx';
import { SellerDashboardView } from './views/SellerDashboardView.jsx';
import { AdminConsoleView } from './views/AdminConsoleView.jsx';

function parseRoute(pathname) {
  const path = pathname || '/';
  if (path.startsWith('/store/')) {
    return { view: 'store', slug: decodeURIComponent(path.slice(7)) };
  }
  if (path.startsWith('/product/')) {
    return { view: 'product', slug: decodeURIComponent(path.slice(9)) };
  }
  if (path === '/stores') return { view: 'stores' };
  if (path === '/compare') return { view: 'compare' };
  if (path === '/track') return { view: 'track' };
  if (path === '/rewards') return { view: 'rewards' };
  if (path === '/seller') return { view: 'seller' };
  if (path === '/admin') return { view: 'admin' };
  return { view: 'marketplace' };
}

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname));
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [stores, setStores] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const [cart, setCart] = useState([]);
  const [compareIds, setCompareIds] = useState([1, 2]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [trackOrderNumber, setTrackOrderNumber] = useState('');

  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toast, setToast] = useState('');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2600);
  }

  function navigate(path) {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parseRoute(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  async function loadCatalog() {
    try {
      const [catRes, storeRes] = await Promise.all([
        apiRequest('/catalog/products'),
        apiRequest('/stores'),
      ]);
      setProducts(catRes.products || []);
      setCategories(catRes.categories || []);
      setBanners(catRes.banners || []);
      setCoupons(catRes.coupons || []);
      setStores(storeRes.stores || []);
    } catch {
      // ignore initial error
    }
  }

  async function refreshUserContext(activeToken) {
    if (!activeToken) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const [meRes, rwRes] = await Promise.all([
        apiRequest('/auth/me', { token: activeToken }),
        apiRequest('/rewards/summary', { token: activeToken }),
      ]);
      setUser(meRes.user);
      const unread = (rwRes.notifications || []).filter((n) => !n.is_read).length;
      setUnreadNotifications(unread);
    } catch {
      // silent
    }
  }

  useEffect(() => {
    loadCatalog();
  }, []);

  useEffect(() => {
    if (token) {
      refreshUserContext(token);
    }
  }, [token]);

  function handleAuthSuccess(newToken, newUser) {
    setToken(newToken);
    setUser(newUser);
    showToast(`Welcome back, ${newUser.name}`);
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
    setUnreadNotifications(0);
    if (route.view === 'seller' || route.view === 'admin') {
      navigate('/');
    }
    showToast('Signed out');
  }

  function handleSelectProduct(slug) {
    const found = products.find((p) => p.slug === slug);
    if (found) {
      setRecentlyViewed((prev) => [found, ...prev.filter((item) => item.id !== found.id)].slice(0, 6));
    }
    navigate(`/product/${slug}`);
  }

  function handleAddToCart(product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id
            ? { ...i, quantity: Math.min(product.stock || 99, i.quantity + 1) }
            : i
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    showToast(`Added ${product.name} to bag`);
  }

  function handleUpdateQty(productId, nextQty) {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== productId));
    } else {
      setCart((prev) => prev.map((i) => (i.id === productId ? { ...i, quantity: nextQty } : i)));
    }
  }

  function handleToggleCompare(product) {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        showToast(`Removed ${product.name} from comparison`);
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 4) {
        showToast('Comparison supports up to 4 products at once');
        return prev;
      }
      showToast(`Added ${product.name} to comparison`);
      return [...prev, product.id];
    });
  }

  function handleOrderSuccess(res) {
    loadCatalog();
    refreshUserContext(token);
    setTrackOrderNumber(res.orderNumber);
    navigate('/track');
    showToast(`Order ${res.orderNumber} confirmed`);
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#06130D] text-[#F2FFF7]">
      <Header
        activeView={route.view}
        navigate={navigate}
        user={user}
        cartCount={cartCount}
        compareCount={compareIds.length}
        unreadNotifications={unreadNotifications}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {route.view === 'marketplace' && (
          <MarketplaceView
            products={products}
            categories={categories}
            stores={stores}
            banners={banners}
            recentlyViewed={recentlyViewed}
            compareIds={compareIds}
            onSelectProduct={handleSelectProduct}
            onSelectStore={(slug) => navigate(`/store/${slug}`)}
            onAddToCart={handleAddToCart}
            onToggleCompare={handleToggleCompare}
            onOpenAssistant={() => setAssistantOpen(true)}
          />
        )}

        {route.view === 'stores' && (
          <StoresDirectoryView
            stores={stores}
            onSelectStore={(slug) => navigate(`/store/${slug}`)}
          />
        )}

        {route.view === 'store' && (
          <StorefrontView
            slug={route.slug}
            onBack={() => navigate('/stores')}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
          />
        )}

        {route.view === 'product' && (
          <ProductDetailView
            slug={route.slug}
            token={token}
            user={user}
            compareIds={compareIds}
            onBack={() => navigate('/')}
            onSelectStore={(slug) => navigate(`/store/${slug}`)}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onToggleCompare={handleToggleCompare}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}

        {route.view === 'compare' && (
          <CompareView
            products={products}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onAddToCart={handleAddToCart}
            onSelectProduct={handleSelectProduct}
            onBrowseMarketplace={() => navigate('/')}
          />
        )}

        {route.view === 'track' && (
          <OrderTrackingView
            token={token}
            user={user}
            initialOrderNumber={trackOrderNumber}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}

        {route.view === 'rewards' && (
          <RewardsSupportView
            token={token}
            user={user}
            onOpenAuth={() => setAuthOpen(true)}
            onNotificationsRead={() => setUnreadNotifications(0)}
          />
        )}

        {route.view === 'seller' && (
          <SellerDashboardView
            token={token}
            user={user}
            onOpenAuth={() => setAuthOpen(true)}
            onSelectStore={(slug) => navigate(`/store/${slug}`)}
          />
        )}

        {route.view === 'admin' && (
          <AdminConsoleView
            token={token}
            user={user}
            onAuthSuccess={handleAuthSuccess}
          />
        )}
      </main>

      <footer className="border-t border-[rgba(0,233,149,0.12)] bg-[#06130D]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <BrandMark size={24} />
              <span className="font-display text-base font-bold text-[#F2FFF7]">BGLCart</span>
            </div>
            <p className="text-xs text-[#9CB7A8]">
              The Future of Shopping. Verified multi-vendor commerce with transparent seller ledgers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#9CB7A8]">
            <button type="button" onClick={() => navigate('/')} className="hover:text-[#00E995]">Marketplace</button>
            <button type="button" onClick={() => navigate('/stores')} className="hover:text-[#00E995]">Storefronts</button>
            <button type="button" onClick={() => navigate('/compare')} className="hover:text-[#00E995]">Compare</button>
            <button type="button" onClick={() => navigate('/track')} className="hover:text-[#00E995]">Track Order</button>
            <button type="button" onClick={() => navigate('/rewards')} className="hover:text-[#00E995]">Rewards & Support</button>
            <button type="button" onClick={() => navigate('/seller')} className="hover:text-[#00E995]">Seller Hub</button>
            <button type="button" onClick={() => navigate('/admin')} className="hover:text-[#00E995]">Super Admin</button>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#10291D] border border-[#00E995]/50 text-xs font-medium text-[#F2FFF7] shadow-xl">
          {toast}
        </div>
      )}

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onOpenAdmin={() => navigate('/admin')}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        user={user}
        token={token}
        activeCoupons={coupons}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={(id) => setCart((prev) => prev.filter((i) => i.id !== id))}
        onClearCart={() => setCart([])}
        onOrderSuccess={handleOrderSuccess}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <AssistantDrawer
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        onSelectProduct={handleSelectProduct}
        onAddToCart={handleAddToCart}
        onToggleCompare={handleToggleCompare}
      />
    </div>
  );
}
