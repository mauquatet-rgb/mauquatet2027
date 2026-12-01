import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ShopHeader } from './components/ShopHeader';
import { Home } from './components/Home';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { Admin } from './components/Admin';
import { ProductQuickView } from './components/ProductQuickView';
import {
  DEFAULT_PRODUCTS, DEFAULT_SETTINGS, fetchProducts, fetchSettings, imageOf,
  type CartLine, type Product, type Settings,
} from './lib/api';

const CART_KEY = 'nt_cart';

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
  const [filter, setFilter] = useState('all');
  const [quick, setQuick] = useState<Product | null>(null);
  const [route, setRoute] = useState<'shop' | 'admin'>(
    window.location.hash.startsWith('#admin') ? 'admin' : 'shop'
  );

  useEffect(() => {
    fetchSettings().then(setSettings);
    fetchProducts().then(setProducts);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* ignore */ }
  }, [cart]);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash.startsWith('#admin') ? 'admin' : 'shop');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const goAdmin = () => {
    window.location.hash = '#admin';
    setRoute('admin');
    window.scrollTo({ top: 0 });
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
    if (route !== 'shop') {
      window.location.hash = '';
      setRoute('shop');
      setTimeout(() => onNav(target), 60);
      return;
    }
    if (['gio-qua', 'trang-tri', 'qua-tang'].includes(target)) {
      setFilter(target);
      const el = document.getElementById('san-pham');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (target === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target === 'lien-he') {
      const el = document.getElementById('lien-he');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
  };

  if (route === 'admin') {
    return <Admin onExit={() => { window.location.hash = ''; setRoute('shop'); }} />;
  }

  return (
    <div className="min-h-screen">
      <ShopHeader settings={settings} cartCount={cartCount} onCartOpen={() => setCartOpen(true)} onNav={onNav} />

      <Home
        settings={settings}
        products={products}
        onAdd={addToCart}
        onOpen={setQuick}
        onNav={onNav}
        onOpenCart={() => setCartOpen(true)}
        filter={filter}
        setFilter={setFilter}
      />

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
