import { useState } from 'react';
import { Menu, X, ShoppingBag, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Settings } from '../lib/api';

type Props = {
  settings: Settings;
  cartCount: number;
  onCartOpen: () => void;
  onNav: (target: string) => void;
};

const LINKS = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'gio-qua', label: 'Giỏ quà' },
  { id: 'trang-tri', label: 'Trang trí' },
  { id: 'qua-tang', label: 'Quà tặng' },
  { id: 'lien-he', label: 'Liên hệ' },
];

export function ShopHeader({ settings, cartCount, onCartOpen, onNav }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40"
      style={{
        background: 'rgba(255,249,241,0.92)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid var(--border-soft)',
        paddingInline: 'clamp(1rem, 4vw, 2.5rem)',
      }}
    >
      <div className="container-fluid flex items-center justify-between gap-3 py-3">
        <button
          onClick={() => onNav('home')}
          className="flex items-center gap-2 shrink-0"
          aria-label={settings.shopName}
        >
          <span
            className="grid place-items-center rounded-full text-white shrink-0"
            style={{
              width: 'clamp(2.1rem, 6vw, 2.5rem)',
              height: 'clamp(2.1rem, 6vw, 2.5rem)',
              background: 'var(--gradient-crimson)',
              boxShadow: 'var(--shadow-crimson)',
              fontFamily: 'Lora, serif',
              fontSize: '1.1rem',
            }}
          >
            T
          </span>
          <span className="text-left leading-tight">
            <span className="block font-title font-semibold" style={{ fontSize: 'clamp(1rem,3vw,1.2rem)' }}>
              {settings.shopName}
            </span>
            <span className="block text-ink-faint" style={{ fontSize: '0.7rem', letterSpacing: '0.08em' }}>
              QUÀ TẾT HIỆN ĐẠI
            </span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => onNav(l.id)}
              className="px-3 py-2 rounded-full text-ink-soft hover:text-crimson transition-colors font-medium"
              style={{ fontSize: 'var(--fs-small)' }}
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`tel:${settings.hotline.replace(/\s/g, '')}`}
            className="hidden sm:inline-flex items-center gap-2 rounded-full px-3 py-2 text-crimson font-semibold"
            style={{ border: '1px solid var(--border-gold)', fontSize: 'var(--fs-small)' }}
          >
            <Phone size={15} /> {settings.hotline}
          </a>
          <button
            onClick={onCartOpen}
            className="relative inline-flex items-center gap-2 rounded-full px-3 py-2 text-white font-semibold"
            style={{ background: 'var(--gradient-crimson)', fontSize: 'var(--fs-small)' }}
            aria-label="Giỏ hàng"
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {cartCount > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 grid place-items-center rounded-full bg-white text-crimson font-bold"
                style={{ width: 20, height: 20, fontSize: 11, boxShadow: '0 2px 8px rgba(0,0,0,.14)' }}
              >
                {cartCount}
              </span>
            )}
          </button>
          <button
            className="md:hidden grid place-items-center rounded-full"
            style={{ width: 38, height: 38, border: '1px solid var(--border-gold)' }}
            onClick={() => setOpen((v) => !v)}
            aria-label="Mở menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden"
          >
            <div className="container-fluid flex flex-col py-2">
              {LINKS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    onNav(l.id);
                    setOpen(false);
                  }}
                  className="text-left py-3 border-b last:border-0 font-medium text-ink-soft"
                  style={{ fontSize: 'var(--fs-body)' }}
                >
                  {l.label}
                </button>
              ))}
              <a
                href={`tel:${settings.hotline.replace(/\s/g, '')}`}
                className="py-3 font-semibold text-crimson flex items-center gap-2"
                style={{ fontSize: 'var(--fs-body)' }}
              >
                <Phone size={16} /> Gọi {settings.hotline}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
