import { Plus, Star } from 'lucide-react';
import { imageOf, vnd, type Product } from '../lib/api';

type Props = {
  product: Product;
  onAdd: (p: Product) => void;
  onOpen: (p: Product) => void;
};

export function ProductCard({ product, onAdd, onOpen }: Props) {
  return (
    <article className="paper-card overflow-hidden flex flex-col">
      <button onClick={() => onOpen(product)} className="relative block w-full text-left">
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: '1 / 1', background: 'var(--paper-2)' }}>
          <img
            src={imageOf(product)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            style={{ maxWidth: '100%' }}
          />
        </div>
        {product.badge ? (
          <span
            className="absolute top-3 left-3 rounded-full text-white font-semibold"
            style={{
              background: 'var(--gradient-crimson)',
              fontSize: '0.7rem',
              padding: '0.25rem 0.7rem',
              letterSpacing: '0.04em',
            }}
          >
            {product.badge}
          </span>
        ) : null}
      </button>

      <div className="flex flex-col gap-2 p-4 grow">
        <h3 className="font-title font-semibold leading-snug" style={{ fontSize: 'clamp(1rem,2.6vw,1.15rem)' }}>
          {product.name}
        </h3>
        <p className="text-ink-soft line-clamp-2" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.5 }}>
          {product.description}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="min-w-0">
            <div className="font-semibold text-crimson" style={{ fontSize: 'clamp(1.05rem,3vw,1.25rem)' }}>
              {vnd(product.price)}
            </div>
            {product.oldPrice ? (
              <div className="text-ink-faint line-through" style={{ fontSize: '0.8rem' }}>
                {vnd(product.oldPrice)}
              </div>
            ) : null}
          </div>
          <button
            onClick={() => onAdd(product)}
            className="inline-flex items-center gap-1.5 rounded-full text-white font-semibold shrink-0"
            style={{
              background: 'var(--gradient-crimson)',
              padding: '0.5rem 0.85rem',
              fontSize: '0.8rem',
              boxShadow: '0 6px 16px rgba(198,40,40,.22)',
            }}
          >
            <Plus size={14} /> Thêm
          </button>
        </div>
      </div>
    </article>
  );
}

export function RatingPill() {
  return (
    <span className="inline-flex items-center gap-1 text-gold-deep" style={{ fontSize: 'var(--fs-small)' }}>
      <Star size={13} fill="currentColor" /> 4.9
    </span>
  );
}
