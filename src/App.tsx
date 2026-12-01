import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag } from 'lucide-react';
import { ShopHeader } from './components/ShopHeader';
import { Home } from './components/Home';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { Admin } from './components/Admin';
import {
  DEFAULT_PRODUCTS, DEFAULT_SETTINGS, fetchProducts, fetchSettings, imageOf, vnd,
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
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/45" onClick={() => setQuick(null)} />
            <motion.div
              initial={{ scale: 0.94, y: 14 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 10 }}
              className="relative bg-paper rounded-3xl overflow-hidden w-full"
              style={{ maxWidth: 780, maxHeight: '90vh', overflowY: 'auto' }}
            >
              <button
                onClick={() => setQuick(null)}
                className="absolute top-3 right-3 z-10 grid place-items-center rounded-full bg-white/90"
                style={{ width: 34, height: 34 }}
                aria-label="Đóng"
              >
                <X size={17} />
              </button>
              <div className="grid md:grid-cols-2">
                <img src={imageOf(quick)} alt={quick.name} className="w-full object-cover" style={{ aspectRatio: '1/1' }} />
                <div className="p-5">
                  <div className="eyebrow">{quick.badge || 'Nhà Tết'}</div>
                  <h3 className="font-title mt-2" style={{ fontSize: 'clamp(1.2rem,3.5vw,1.6rem)' }}>{quick.name}</h3>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="font-title font-semibold text-crimson" style={{ fontSize: '1.4rem' }}>{vnd(quick.price)}</span>
                    {quick.oldPrice ? (
                      <span className="text-ink-faint line-through" style={{ fontSize: '0.9rem' }}>{vnd(quick.oldPrice)}</span>
                    ) : null}
                  </div>
                  <p className="text-ink-soft mt-3" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.7 }}>{quick.description}</p>
                  <button className="btn-primary w-full mt-5" onClick={() => addToCart(quick)}>
                    <ShoppingBag size={16} /> Thêm vào giỏ
                  </button>
                  <p className="text-ink-faint mt-3" style={{ fontSize: '0.75rem' }}>
                    Gói quà + thiệp viết tay miễn phí. Gọi {settings.hotline} nếu anh cần tư vấn nhanh.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
