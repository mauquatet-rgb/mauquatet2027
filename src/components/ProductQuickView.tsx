import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, ShoppingBag, Gift, Truck, Phone, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import { galleryOf, imageOf, vnd, type Product, type Settings } from '../lib/api';

type Props = {
  product: Product;
  settings: Settings;
  onClose: () => void;
  onAdd: (p: Product) => void;
};

export function ProductQuickView({ product, settings, onClose, onAdd }: Props) {
  const main = imageOf(product);
  const shots = [main, ...galleryOf(product)];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    setActive(0);
  }, [product.id]);

  const multi = shots.length > 1;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.94, y: 14 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 10 }}
        className="relative bg-paper rounded-3xl overflow-hidden w-full"
        style={{ maxWidth: 860, maxHeight: '92vh', overflowY: 'auto' }}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 grid place-items-center rounded-full bg-white/95"
          style={{ width: 34, height: 34, boxShadow: 'var(--shadow-card)' }}
          aria-label="Đóng"
        >
          <X size={17} />
        </button>

        <div className="grid md:grid-cols-2">
          {/* ───── ẢNH ───── */}
          <div className="p-3 sm:p-4" style={{ background: 'var(--paper-2)' }}>
            <div
              className="relative overflow-hidden rounded-2xl bg-white"
              style={{ aspectRatio: '1 / 1', cursor: multi ? 'zoom-in' : 'default' }}
              onClick={() => multi && setZoom(true)}
            >
              <img
                src={shots[active]}
                alt={product.name}
                className="w-full h-full object-cover"
                style={{ maxWidth: '100%' }}
              />
              {multi && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); setActive((i) => (i - 1 + shots.length) % shots.length); }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 grid place-items-center rounded-full bg-white/90"
                    style={{ width: 32, height: 32, boxShadow: 'var(--shadow-card)' }}
                    aria-label="Ảnh trước"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setActive((i) => (i + 1) % shots.length); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 grid place-items-center rounded-full bg-white/90"
                    style={{ width: 32, height: 32, boxShadow: 'var(--shadow-card)' }}
                    aria-label="Ảnh sau"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <span
                    className="absolute bottom-2 right-2 rounded-full bg-black/55 text-white"
                    style={{ fontSize: '0.7rem', padding: '0.15rem 0.55rem' }}
                  >
                    {active + 1}/{shots.length}
                  </span>
                </>
              )}
            </div>

            {multi && (
              <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                {shots.map((s, i) => (
                  <button
                    key={s + i}
                    onClick={() => setActive(i)}
                    className="shrink-0 overflow-hidden rounded-xl"
                    style={{
                      width: 62,
                      height: 62,
                      border: i === active ? '2px solid var(--crimson)' : '1px solid var(--border-soft)',
                      background: '#fff',
                    }}
                    aria-label={`Ảnh ${i + 1}`}
                  >
                    <img src={s} alt="" className="w-full h-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}

            {multi && (
              <div className="flex items-center gap-1.5 mt-2 text-ink-faint" style={{ fontSize: '0.72rem' }}>
                <Images size={13} /> Ảnh thật tại xưởng — bấm ảnh để xem lớn
              </div>
            )}
          </div>

          {/* ───── THÔNG TIN ───── */}
          <div className="p-4 sm:p-5">
            <div className="eyebrow">{product.badge || 'Nhà Tết'}</div>
            <h3 className="font-title mt-2" style={{ fontSize: 'clamp(1.2rem,3.5vw,1.6rem)' }}>{product.name}</h3>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="font-title font-semibold text-crimson" style={{ fontSize: '1.4rem' }}>{vnd(product.price)}</span>
              {product.oldPrice ? (
                <span className="text-ink-faint line-through" style={{ fontSize: '0.9rem' }}>{vnd(product.oldPrice)}</span>
              ) : null}
            </div>
            <p className="text-ink-soft mt-3" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.7 }}>{product.description}</p>

            <div className="mt-4 grid gap-2">
              {[
                { icon: Gift, t: 'Gói quà + thiệp viết tay miễn phí' },
                { icon: Truck, t: 'Nội thành 2–4 giờ · toàn quốc 1–3 ngày' },
              ].map((f) => (
                <div key={f.t} className="flex items-center gap-2 text-ink-soft" style={{ fontSize: '0.82rem' }}>
                  <f.icon size={14} className="text-crimson shrink-0" /> {f.t}
                </div>
              ))}
            </div>

            <button className="btn-primary w-full mt-5" onClick={() => onAdd(product)}>
              <ShoppingBag size={16} /> Thêm vào giỏ
            </button>
            <a
              href={`tel:${(settings.hotline || '').replace(/\s/g, '')}`}
              className="btn-ghost w-full mt-2 justify-center"
              style={{ display: 'inline-flex' }}
            >
              <Phone size={15} /> Gọi {settings.hotline}
            </a>
          </div>
        </div>
      </motion.div>

      {/* xem ảnh lớn */}
      {zoom && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-3"
          onClick={() => setZoom(false)}
        >
          <img src={shots[active]} alt={product.name} className="max-w-full max-h-full object-contain" />
          <button
            onClick={() => setZoom(false)}
            className="absolute top-4 right-4 grid place-items-center rounded-full bg-white/90"
            style={{ width: 36, height: 36 }}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </motion.div>
  );
}
