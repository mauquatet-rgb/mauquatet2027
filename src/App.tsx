import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ShopHeader } from './components/ShopHeader';
import { Home } from './components/Home';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { Admin } from './components/Admin';
import { ProductQuickView } from './components/ProductQuickView';
import { ProductExplorer } from './components/ProductExplorer';
import {
  DEFAULT_PRODUCTS, DEFAULT_SETTINGS, fetchProducts, fetchSettings, imageOf,
  type CartLine, type Product, type Settings,
} from './lib/api';

const CART_KEY = 'nt_cart';

/** Đọc route từ hash: #admin → quản trị, #san-pham → trang tất cả sản phẩm */
function readRoute(): 'shop' | 'catalog' | 'admin' {
  const h = window.location.hash;
  if (h.startsWith('#admin')) return 'admin';
  if (h.startsWith('#san-pham')) return 'catalog';
  return 'shop';
}

function loadCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [cart, setCart] = useState<CartLine[]>(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [route, setRoute] = useState<'shop' | 'catalog' | 'admin'>(readRoute);
  const [catalog, setCatalog] = useState<{ cat: string; collection: string | null }>({ cat: 'all', collection: null });

  useEffect(() => {
    fetchSettings().then(setSettings);
    fetchProducts().then(setProducts);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* ignore */ }
  }, [cart]);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const goAdmin = () => {
    window.location.hash = '#admin';
    setRoute('admin');
    window.scrollTo({ top: 0 });
  };

  const goShop = () => {
    window.location.hash = '';
    setRoute('shop');
    window.scrollTo({ top: 0 });
  };

  /** Mở trang "Tất cả sản phẩm", có thể kèm danh mục hoặc bộ sưu tập */
  const openCatalog = (cat = 'all', collection: string | null = null) => {
    setCatalog({ cat, collection });
    window.location.hash = '#san-pham';
    setRoute('catalog');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const addToCart = useCallback((p: Product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.id === p.id);
      if (found) return prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { id: p.id, name: p.name, price: p.price, qty: 1, image: imageOf(p) }];
    });
    setQuick(null);
    setCartOpen(true);
  }, []);

  const setQty = (id: string, qty: number) =>
    setCart((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i))));

  const remove = (id: string) => setCart((prev) => prev.filter((i) => i.id !== id));
  const clear = () => setCart([]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const onNav = (target: string) => {
    if (['gio-qua', 'trang-tri', 'qua-tang'].includes(target)) {
      openCatalog(target);
      return;
    }
    if (target === 'home') {
      if (route !== 'shop') {
        goShop();
        return;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target === 'lien-he') {
      if (route !== 'shop') {
        goShop();
        setTimeout(() => document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
        return;
      }
      document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (target === 'san-pham' || target === 'all') {
      openCatalog('all');
    }
  };

  if (route === 'admin') {
    return <Admin onExit={goShop} />;
  }

  return (
    <div className="min-h-screen">
      <ShopHeader
        settings={settings}
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
        onNav={onNav}
      />

      {route === 'catalog' ? (
        <ProductExplorer
          key={`${catalog.cat}-${catalog.collection ?? 'none'}-${products.length}`}
          products={products}
          onAdd={addToCart}
          onOpen={setQuick}
          onHome={goShop}
          initialCat={catalog.cat}
          initialCollection={catalog.collection}
        />
      ) : (
        <Home
          settings={settings}
          products={products}
          onAdd={addToCart}
          onOpen={setQuick}
          onNav={onNav}
          onOpenCart={() => setCartOpen(true)}
          onCatalog={openCatalog}
        />
      )}

      <Footer settings={settings} onAdmin={goAdmin} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        setQty={setQty}
        remove={remove}
        clear={clear}
      />

      <AnimatePresence>
        {quick && (
          <ProductQuickView
            product={quick}
            settings={settings}
            onClose={() => setQuick(null)}
            onAdd={addToCart}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
